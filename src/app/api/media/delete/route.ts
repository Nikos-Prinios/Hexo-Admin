import { NextRequest, NextResponse } from 'next/server'
import { unlink, readdir } from 'fs/promises'
import path from 'path'

// Fonction pour trouver le répertoire parent du blog Hexo
async function findHexoRoot(currentDir: string): Promise<string> {
  let dir = currentDir
  
  // D'abord, essayer le répertoire parent (au cas où l'admin est dans un sous-dossier)
  const parentDir = path.dirname(dir)
  if (parentDir !== dir) {
    try {
      const files = await readdir(parentDir)
      
      // Vérifier si le parent contient directement _config.yml et source
      if (files.includes('_config.yml') && files.includes('source')) {
        // Vérifier si c'est bien un projet Hexo en lisant le contenu
        try {
          const configContent = await readFile(path.join(parentDir, '_config.yml'), 'utf-8')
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
          const subDirFiles = await readdir(subDirPath)
          if (subDirFiles.includes('_config.yml') && subDirFiles.includes('source')) {
            // Vérifier si c'est bien un projet Hexo en lisant le contenu
            try {
              const configContent = await readFile(path.join(subDirPath, '_config.yml'), 'utf-8')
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
      const files = await readdir(dir)
      
      if (files.includes('_config.yml')) {
        // Vérifier si c'est bien un projet Hexo en lisant le contenu
        try {
          const configContent = await readFile(path.join(dir, '_config.yml'), 'utf-8')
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

// Helper function to read file (since we don't have it imported)
async function readFile(filePath: string, encoding: BufferEncoding): Promise<string> {
  const fs = await import('fs/promises')
  return fs.readFile(filePath, encoding)
}

export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json()
    const { postId, fileName } = body
    
    if (!postId || !fileName) {
      return NextResponse.json(
        { error: 'Paramètres manquants' },
        { status: 400 }
      )
    }

    const hexoRoot = await findHexoRoot(process.cwd())
    const mediaDir = path.join(hexoRoot, 'source', postId)
    const filePath = path.join(mediaDir, fileName)
    
    // Vérifier que le fichier existe
    const fs = await import('fs/promises')
    try {
      await fs.access(filePath)
    } catch {
      return NextResponse.json(
        { error: 'Fichier non trouvé' },
        { status: 404 }
      )
    }
    
    // Supprimer le fichier
    await unlink(filePath)
    
    return NextResponse.json({ 
      success: true, 
      message: 'Fichier supprimé avec succès'
    })
  } catch (error) {
    console.error('Erreur lors de la suppression:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la suppression', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}