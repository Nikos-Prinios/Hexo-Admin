import { NextRequest, NextResponse } from 'next/server'
import { writeFile, mkdir, readdir } from 'fs/promises'
import path from 'path'
import { exec } from 'child_process'
import { promisify } from 'util'

const execAsync = promisify(exec)

interface MediaFile {
  name: string
  type: 'image' | 'audio'
  url: string
  size: number
  path: string
}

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

// Redimensionner une image à 900px de largeur
async function resizeImage(inputPath: string, outputPath: string): Promise<void> {
  try {
    // Utiliser ImageMagick si disponible, sinon utiliser sharp
    const convertCommand = `convert "${inputPath}" -resize 900x -quality 85 "${outputPath}"`
    await execAsync(convertCommand)
  } catch (error) {
    console.error('Erreur lors du redimensionnement avec ImageMagick:', error)
    // Si ImageMagick n'est pas disponible, essayer avec sharp
    try {
      const sharp = (await import('sharp')).default
      await sharp(inputPath)
        .resize({ width: 900 })
        .jpeg({ quality: 85 })
        .toFile(outputPath)
    } catch (sharpError) {
      console.error('Erreur lors du redimensionnement avec sharp:', sharpError)
      // Si sharp n'est pas disponible, copier simplement le fichier
      const fs = await import('fs/promises')
      await fs.copyFile(inputPath, outputPath)
    }
  }
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const postId = formData.get('postId') as string
    
    if (!postId) {
      return NextResponse.json(
        { error: 'ID de l\'article manquant' },
        { status: 400 }
      )
    }

    const hexoRoot = await findHexoRoot(process.cwd())
    
    // Créer le dossier des médias pour l'article si nécessaire
    // Pour les IDs temporaires, utiliser un dossier temporaire
    const isTemp = postId.startsWith('temp_')
    const mediaDir = isTemp 
      ? path.join(hexoRoot, 'source', '_temp_media', postId)
      : path.join(hexoRoot, 'source', postId)
    
    try {
      await mkdir(mediaDir, { recursive: true })
    } catch (error) {
      // Le répertoire existe déjà
    }

    const uploadedFiles: MediaFile[] = []
    
    // Récupérer tous les fichiers uploadés
    const files = formData.getAll('file') as File[]
    
    for (let i = 0; i < files.length; i++) {
      const file = files[i] as File
      const bytes = await file.arrayBuffer()
      const buffer = Buffer.from(bytes)
      
      // Déterminer le type de fichier
      const fileType = file.type.startsWith('image/') ? 'image' : 'audio'
      const fileExtension = path.extname(file.name)
      const fileName = `${Date.now()}_${file.name}`
      const filePath = path.join(mediaDir, fileName)
      
      // Sauvegarder le fichier original
      await writeFile(filePath, buffer)
      
      // Si c'est une image, la redimensionner
      if (fileType === 'image') {
        const resizedFileName = `resized_${fileName}`
        const resizedFilePath = path.join(mediaDir, resizedFileName)
        await resizeImage(filePath, resizedFilePath)
        
        // Supprimer l'original et utiliser le redimensionné
        const fs = await import('fs/promises')
        await fs.unlink(filePath)
        
        uploadedFiles.push({
          name: resizedFileName,
          type: fileType,
          url: `/source/${postId}/${resizedFileName}`,
          size: buffer.length,
          path: resizedFilePath
        })
      } else {
        uploadedFiles.push({
          name: fileName,
          type: fileType,
          url: `/source/${postId}/${fileName}`,
          size: buffer.length,
          path: filePath
        })
      }
    }

    return NextResponse.json({ 
      success: true, 
      message: 'Fichiers uploadés avec succès',
      files: uploadedFiles
    })
  } catch (error) {
    console.error('Erreur lors de l\'upload:', error)
    return NextResponse.json(
      { error: 'Erreur lors de l\'upload des fichiers', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}