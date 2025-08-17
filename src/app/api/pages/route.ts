import { NextRequest, NextResponse } from 'next/server'
import { exec } from 'child_process'
import { promisify } from 'util'
import fs from 'fs/promises'
import path from 'path'

const execAsync = promisify(exec)

// Fonction pour trouver le répertoire parent du blog Hexo
async function findHexoRoot(currentDir: string): Promise<string> {
  let dir = currentDir
  
  // D'abord, essayer le répertoire parent (au cas où l'admin est dans un sous-dossier)
  const parentDir = path.dirname(dir)
  if (parentDir !== dir) {
    try {
      const files = await fs.readdir(parentDir)
      
      // Vérifier si le parent contient directement _config.yml et source
      if (files.includes('_config.yml') && files.includes('source')) {
        // Vérifier si c'est bien un projet Hexo en lisant le contenu
        try {
          const configContent = await fs.readFile(path.join(parentDir, '_config.yml'), 'utf-8')
          if (configContent.includes('Hexo') || configContent.includes('source_dir') || configContent.includes('theme:')) {
            return parentDir
          }
        } catch {
          // Si on ne peut pas lire le fichier, on assume que c'est un projet Hexo si _config.yml existe
          return parentDir
        }
      }
      
      // Vérifier si un des sous-répertoires du parent contient _config.yml et source
      for (const file of files) {
        const subDirPath = path.join(parentDir, file)
        try {
          const subDirFiles = await fs.readdir(subDirPath)
          if (subDirFiles.includes('_config.yml') && subDirFiles.includes('source')) {
            // Vérifier si c'est bien un projet Hexo en lisant le contenu
            try {
              const configContent = await fs.readFile(path.join(subDirPath, '_config.yml'), 'utf-8')
              if (configContent.includes('Hexo') || configContent.includes('source_dir') || configContent.includes('theme:')) {
                return subDirPath
              }
            } catch {
              // Si on ne peut pas lire le fichier, on assume que c'est un projet Hexo si _config.yml existe
              return subDirPath
            }
          }
        } catch (error) {
          // Pas un répertoire ou erreur d'accès, continuer
        }
      }
    } catch (error) {
      // Continuer avec la recherche normale
    }
  }
  
  // Si le parent ne fonctionne pas, remonter normalement
  while (dir !== '/') {
    try {
      const files = await fs.readdir(dir)
      
      if (files.includes('_config.yml')) {
        // Vérifier si c'est bien un projet Hexo en lisant le contenu
        try {
          const configContent = await fs.readFile(path.join(dir, '_config.yml'), 'utf-8')
          if (configContent.includes('Hexo') || configContent.includes('source_dir') || configContent.includes('theme:')) {
            return dir
          }
        } catch {
          // Si on ne peut pas lire le fichier, on assume que c'est un projet Hexo si _config.yml existe
          return dir
        }
      }
    } catch (error) {
      // Continuer à remonter
    }
    
    dir = path.dirname(dir)
    if (dir === currentDir) break // Éviter une boucle infinie
    currentDir = dir
  }
  
  throw new Error('Répertoire racine Hexo non trouvé')
}

// Parser le frontmatter d'un article Hexo
function parseFrontmatter(content: string) {
  const frontmatterRegex = /^---\s*\n([\s\S]*?)\n---\s*\n([\s\S]*)$/
  const match = content.match(frontmatterRegex)
  
  if (!match) {
    return {
      frontmatter: {},
      content: content
    }
  }
  
  const frontmatterLines = match[1].split('\n')
  const frontmatter: any = {}
  
  frontmatterLines.forEach(line => {
    const [key, ...valueParts] = line.split(':')
    if (key && valueParts.length > 0) {
      const value = valueParts.join(':').trim()
      const cleanKey = key.trim()
      
      // Gérer les tableaux YAML (comme les tags)
      if (value.startsWith('[') && value.endsWith(']')) {
        try {
          // Parser le tableau YAML
          const arrayContent = value.slice(1, -1)
          if (arrayContent.trim() === '') {
            frontmatter[cleanKey] = []
          } else {
            // Diviser par les virgules et nettoyer chaque élément
            const items = arrayContent.split(',').map(item => {
              const cleaned = item.trim().replace(/^["']|["']$/g, '')
              return cleaned
            }).filter(item => item.length > 0)
            frontmatter[cleanKey] = items
          }
        } catch (error) {
          // En cas d'erreur de parsing, garder comme chaîne
          frontmatter[cleanKey] = value.replace(/^["']|["']$/g, '')
        }
      } else {
        // Pour les valeurs simples, supprimer les guillemets
        frontmatter[cleanKey] = value.replace(/^["']|["']$/g, '')
      }
    }
  })
  
  return {
    frontmatter,
    content: match[2].trim()
  }
}

// Formater la date pour l'affichage
function formatDate(dateString: string): string {
  try {
    const date = new Date(dateString)
    return date.toISOString().split('T')[0]
  } catch {
    return dateString
  }
}

// Fonction pour récupérer tous les fichiers markdown de tous les répertoires (sauf ceux commençant par '_')
async function getAllMarkdownFiles(sourceDir: string): Promise<Array<{filePath: string, slug: string, relativePath: string}>> {
  const files: Array<{filePath: string, slug: string, relativePath: string}> = []
  
  async function scanDirectory(dir: string, relativePath: string = '') {
    try {
      const items = await fs.readdir(dir, { withFileTypes: true })
      
      for (const item of items) {
        const fullPath = path.join(dir, item.name)
        const itemRelativePath = path.join(relativePath, item.name)
        
        if (item.isDirectory()) {
          // Ignorer les répertoires commençant par '_'
          if (!item.name.startsWith('_')) {
            await scanDirectory(fullPath, itemRelativePath)
          }
        } else if (item.isFile() && (item.name.endsWith('.md') || item.name.endsWith('.markdown'))) {
          // Extraire le slug du nom du fichier
          let slug = path.basename(item.name, path.extname(item.name))
          
          // Si le fichier s'appelle index.md, utiliser le nom du répertoire parent comme slug
          if (slug === 'index' && relativePath) {
            slug = path.basename(relativePath)
          }
          
          files.push({
            filePath: fullPath,
            slug: slug,
            relativePath: itemRelativePath
          })
        }
      }
    } catch (error) {
      console.error(`Erreur lors du scan du répertoire ${dir}:`, error)
    }
  }
  
  await scanDirectory(sourceDir)
  return files
}

export async function GET(request: NextRequest) {
  try {
    // Trouver le répertoire racine du blog Hexo
    const hexoRoot = await findHexoRoot(process.cwd())
    const sourceDir = path.join(hexoRoot, 'source')
    
    // Récupérer tous les fichiers markdown de tous les répertoires (sauf ceux commençant par '_')
    const allFiles = await getAllMarkdownFiles(sourceDir)
    
    const pages: any[] = []
    
    for (const fileInfo of allFiles) {
      try {
        const content = await fs.readFile(fileInfo.filePath, 'utf-8')
        const { frontmatter } = parseFrontmatter(content)
        
        // Ne prendre que les pages (pas dans _posts ou _drafts)
        const isPage = !fileInfo.filePath.includes('_posts') && !fileInfo.filePath.includes('_drafts')
        
        if (!isPage) {
          continue
        }
        
        // Déterminer le statut (brouillon si dans _drafts, publié sinon)
        const isDraft = fileInfo.filePath.includes('_drafts')
        const status = isDraft ? 'Brouillon' : 'Publié'
        
        const page = {
          id: fileInfo.slug,
          title: frontmatter.title || fileInfo.slug,
          slug: fileInfo.slug,
          status: status,
          date: formatDate(frontmatter.date || new Date().toISOString()),
          author: frontmatter.author || 'Admin',
          category: frontmatter.categories || (Array.isArray(frontmatter.category) ? frontmatter.category[0] : frontmatter.category) || 'Non catégorisé',
          tags: frontmatter.tags ? (Array.isArray(frontmatter.tags) ? frontmatter.tags : [frontmatter.tags]) : [],
          excerpt: frontmatter.excerpt || '',
          template: frontmatter.layout || 'page',
          visibility: 'Public', // Par défaut, les pages sont publiques
          relativePath: fileInfo.relativePath,
          views: Math.floor(Math.random() * 1000), // Simulé pour l'instant
          filePath: fileInfo.filePath,
          hexoRoot: hexoRoot
        }
        
        pages.push(page)
      } catch (error) {
        console.error(`Erreur lors de la lecture du fichier ${fileInfo.filePath}:`, error)
      }
    }
    
    // Trier par date (du plus récent au plus ancien)
    pages.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    
    return NextResponse.json({ pages, hexoRoot })
  } catch (error) {
    console.error('Erreur lors de la récupération des pages:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des pages', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { title, slug, content, excerpt, category, tags, status, publishedAt } = body
    
    // Trouver le répertoire racine du blog Hexo
    const hexoRoot = await findHexoRoot(process.cwd())
    
    // Pour les pages, utiliser le répertoire source racine
    const targetDir = path.join(hexoRoot, 'source')
    
    // S'assurer que le répertoire existe
    await fs.mkdir(targetDir, { recursive: true })
    
    // Créer le frontmatter
    const frontmatterLines = [
      '---',
      `title: "${title}"`,
      `date: ${publishedAt || new Date().toISOString()}`,
      `layout: page`,
    ]
    
    // Gérer les catégories (format Hexo correct)
    if (category) {
      frontmatterLines.push(`categories: ${category}`)
    }
    
    // Gérer les tags (format Hexo correct)
    if (tags && tags.length > 0) {
      if (tags.length === 1) {
        frontmatterLines.push(`tags: ${tags[0]}`)
      } else {
        frontmatterLines.push(`tags: [${tags.map(tag => `"${tag.trim()}"`).join(', ')}]`)
      }
    }
    
    // Ajouter l'extrait si présent
    if (excerpt) {
      frontmatterLines.push(`excerpt: "${excerpt}"`)
    }
    
    frontmatterLines.push('---')
    
    const frontmatter = frontmatterLines.join('\n')
    
    // Créer le contenu complet
    const fullContent = `${frontmatter}\n\n${content}`
    
    // Écrire le fichier
    const filePath = path.join(targetDir, `${slug}.md`)
    await fs.writeFile(filePath, fullContent, 'utf-8')
    
    // Exécuter la commande hexo generate pour mettre à jour le blog
    try {
      await execAsync('cd "' + hexoRoot + '" && hexo generate')
    } catch (generateError) {
      console.error('Erreur lors de la génération du blog:', generateError)
      // Ne pas échouer la requête si la génération échoue
    }
    
    return NextResponse.json({ 
      success: true, 
      message: 'Page créée avec succès',
      filePath,
      hexoRoot 
    })
  } catch (error) {
    console.error('Erreur lors de la création de la page:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la création de la page', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}