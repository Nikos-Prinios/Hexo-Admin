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
          // Ignorer les répertoires commençant par '_' sauf _posts et _drafts
          if (!item.name.startsWith('_') || item.name === '_posts' || item.name === '_drafts') {
            await scanDirectory(fullPath, itemRelativePath)
          }
        } else if (item.isFile() && (item.name.endsWith('.md') || item.name.endsWith('.markdown'))) {
          // Extraire le slug du nom du fichier
          const slug = path.basename(item.name, path.extname(item.name))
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

export async function GET(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const { slug } = params
    const hexoRoot = await findHexoRoot(process.cwd())
    const sourceDir = path.join(hexoRoot, 'source')
    
    // Chercher dans tous les répertoires (sauf ceux commençant par '_')
    const allFiles = await getAllMarkdownFiles(sourceDir)
    
    let postContent: string | null = null
    let filePath: string | null = null
    let fileInfo: any = null
    
    for (const file of allFiles) {
      if (file.slug === slug) {
        try {
          postContent = await fs.readFile(file.filePath, 'utf-8')
          filePath = file.filePath
          fileInfo = file
          break
        } catch (error) {
          console.error(`Erreur lors de la lecture du fichier ${file.filePath}:`, error)
        }
      }
    }
    
    if (!postContent || !filePath || !fileInfo) {
      return NextResponse.json(
        { error: 'Article/Page non trouvé' },
        { status: 404 }
      )
    }
    
    const { frontmatter, content } = parseFrontmatter(postContent)
    
    // Déterminer le type (post ou page) basé sur le répertoire
    const isPost = filePath.includes('_posts') || filePath.includes('_drafts')
    const type = isPost ? 'post' : 'page'
    
    // Déterminer le statut (brouillon si dans _drafts, publié sinon)
    const isDraft = filePath.includes('_drafts')
    const status = isDraft ? 'Brouillon' : 'Publié'
    
    const post = {
      id: slug,
      title: frontmatter.title || slug,
      slug: slug,
      status: status,
      date: formatDate(frontmatter.date || new Date().toISOString()),
      author: frontmatter.author || 'Admin',
      category: frontmatter.categories || (Array.isArray(frontmatter.category) ? frontmatter.category[0] : frontmatter.category) || 'Non catégorisé',
      tags: frontmatter.tags ? (Array.isArray(frontmatter.tags) ? frontmatter.tags : [frontmatter.tags]) : [],
      excerpt: frontmatter.excerpt || '',
      content: content,
      type: type,
      relativePath: fileInfo?.relativePath || '',
      views: Math.floor(Math.random() * 1000),
      comments: Math.floor(Math.random() * 50),
      filePath: filePath,
      hexoRoot: hexoRoot
    }
    
    return NextResponse.json({ post })
  } catch (error) {
    console.error('Erreur lors de la récupération de l\'article:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération de l\'article', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const { slug } = params
    const body = await request.json()
    const { title, newSlug, content, excerpt, category, tags, status, publishedAt } = body
    
    const hexoRoot = await findHexoRoot(process.cwd())
    const sourceDir = path.join(hexoRoot, 'source')
    
    // Trouver le fichier actuel
    const allFiles = await getAllMarkdownFiles(sourceDir)
    
    let currentFilePath = ''
    
    for (const file of allFiles) {
      if (file.slug === slug) {
        currentFilePath = file.filePath
        break
      }
    }
    
    if (!currentFilePath) {
      return NextResponse.json(
        { error: 'Article/Page non trouvé' },
        { status: 404 }
      )
    }
    
    // Déterminer le nouveau répertoire
    const isPost = currentFilePath.includes('_posts') || currentFilePath.includes('_drafts')
    let newDir
    
    if (isPost) {
      // Pour les posts, utiliser _posts ou _drafts selon le statut
      newDir = status === 'Brouillon' 
        ? path.join(hexoRoot, 'source', '_drafts')
        : path.join(hexoRoot, 'source', '_posts')
    } else {
      // Pour les pages, conserver le répertoire d'origine ou utiliser la racine de source
      const currentDir = path.dirname(currentFilePath)
      newDir = currentDir
    }
    
    await fs.mkdir(newDir, { recursive: true })
    
    // Créer le frontmatter
    const frontmatterLines = [
      '---',
      `title: "${title}"`,
      `date: ${publishedAt || new Date().toISOString()}`,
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
    
    // Déterminer le nouveau chemin du fichier
    const finalSlug = newSlug || slug
    const newFilePath = path.join(newDir, `${finalSlug}.md`)
    
    // Si le slug a changé ou le répertoire a changé, supprimer l'ancien fichier
    if (currentFilePath !== newFilePath) {
      await fs.unlink(currentFilePath)
    }
    
    // Écrire le nouveau fichier
    await fs.writeFile(newFilePath, fullContent, 'utf-8')
    
    // Exécuter la commande hexo generate
    try {
      await execAsync('cd "' + hexoRoot + '" && hexo generate')
    } catch (generateError) {
      console.error('Erreur lors de la génération du blog:', generateError)
    }
    
    return NextResponse.json({ 
      success: true, 
      message: 'Article/Page mis à jour avec succès',
      filePath: newFilePath,
      hexoRoot,
      newSlug: finalSlug
    })
  } catch (error) {
    console.error('Erreur lors de la mise à jour de l\'article:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la mise à jour de l\'article', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const { slug } = params
    const hexoRoot = await findHexoRoot(process.cwd())
    const sourceDir = path.join(hexoRoot, 'source')
    
    // Chercher et supprimer le fichier
    const allFiles = await getAllMarkdownFiles(sourceDir)
    
    let deletedFilePath = ''
    
    for (const file of allFiles) {
      if (file.slug === slug) {
        try {
          await fs.unlink(file.filePath)
          deletedFilePath = file.filePath
          break
        } catch (error) {
          console.error(`Erreur lors de la suppression du fichier ${file.filePath}:`, error)
        }
      }
    }
    
    if (!deletedFilePath) {
      return NextResponse.json(
        { error: 'Article/Page non trouvé' },
        { status: 404 }
      )
    }
    
    // Exécuter la commande hexo generate
    try {
      await execAsync('cd "' + hexoRoot + '" && hexo generate')
    } catch (generateError) {
      console.error('Erreur lors de la génération du blog:', generateError)
    }
    
    return NextResponse.json({ 
      success: true, 
      message: 'Article/Page supprimé avec succès',
      deletedFilePath,
      hexoRoot
    })
  } catch (error) {
    console.error('Erreur lors de la suppression de l\'article:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la suppression de l\'article', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}