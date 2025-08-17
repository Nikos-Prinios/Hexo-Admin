import { NextRequest, NextResponse } from 'next/server'
import { exec } from 'child_process'
import { promisify } from 'util'
import fs from 'fs/promises'
import path from 'path'

const execAsync = promisify(exec)

// Fonction pour trouver le répertoire parent du blog Hexo
async function findHexoRoot(currentDir: string): Promise<string> {
  let dir = currentDir
  
  while (dir !== '/') {
    try {
      const files = await fs.readdir(dir)
      if (files.includes('_config.yml') || files.includes('package.json')) {
        try {
          const packageJson = await fs.readFile(path.join(dir, 'package.json'), 'utf-8')
          if (packageJson.includes('hexo')) {
            return dir
          }
        } catch {
          const configContent = await fs.readFile(path.join(dir, '_config.yml'), 'utf-8')
          if (configContent.includes('Hexo')) {
            return dir
          }
        }
      }
    } catch (error) {
      // Continuer à remonter
    }
    
    dir = path.dirname(dir)
  }
  
  throw new Error('Répertoire racine Hexo non trouvé')
}

// Obtenir les informations sur un fichier
async function getFileInfo(filePath: string, hexoRoot: string): Promise<any> {
  const stats = await fs.stat(filePath)
  const relativePath = path.relative(hexoRoot, filePath)
  const ext = path.extname(filePath).toLowerCase()
  
  let type = 'file'
  if (['.jpg', '.jpeg', '.png', '.gif', '.svg', '.webp'].includes(ext)) {
    type = 'image'
  } else if (['.mp4', '.avi', '.mov', '.wmv', '.flv'].includes(ext)) {
    type = 'video'
  } else if (['.mp3', '.wav', '.ogg', '.flac'].includes(ext)) {
    type = 'audio'
  } else if (['.pdf', '.doc', '.docx', '.txt', '.md'].includes(ext)) {
    type = 'document'
  }
  
  // Pour les images, essayer d'obtenir les dimensions
  let dimensions: string | null = null
  if (type === 'image' && ext !== '.svg') {
    try {
      // Note: Dans une vraie implémentation, vous utiliseriez une bibliothèque comme 'sharp'
      // Pour l'instant, on va simuler
      dimensions = '800x600'
    } catch (error) {
      // Ignorer les erreurs de lecture des dimensions
    }
  }
  
  return {
    id: relativePath.replace(/[^a-zA-Z0-9]/g, '-'),
    name: path.basename(filePath),
    type,
    size: formatFileSize(stats.size),
    url: `/api/media/file?path=${encodeURIComponent(relativePath)}`,
    uploadDate: stats.mtime.toISOString().split('T')[0],
    dimensions,
    alt: path.basename(filePath, path.extname(filePath)),
    filePath: relativePath
  }
}

// Formater la taille du fichier
function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes'
  
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

// Lister les fichiers dans un répertoire
async function listFiles(dir: string, hexoRoot: string): Promise<any[]> {
  const files: any[] = []
  const entries = await fs.readdir(dir, { withFileTypes: true })
  
  for (const entry of entries) {
    if (entry.isFile()) {
      const filePath = path.join(dir, entry.name)
      const fileInfo = await getFileInfo(filePath, hexoRoot)
      files.push(fileInfo)
    }
  }
  
  return files.sort((a, b) => new Date(b.uploadDate).getTime() - new Date(a.uploadDate).getTime())
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const filePath = searchParams.get('path')
    
    // Trouver le répertoire racine du blog Hexo
    const hexoRoot = await findHexoRoot(process.cwd())
    
    // Si un chemin de fichier est spécifié, retourner le fichier
    if (filePath) {
      const fullPath = path.join(hexoRoot, decodeURIComponent(filePath))
      const fileBuffer = await fs.readFile(fullPath)
      
      return new NextResponse(fileBuffer, {
        headers: {
          'Content-Type': getContentType(path.extname(fullPath)),
          'Cache-Control': 'public, max-age=31536000'
        }
      })
    }
    
    // Sinon, lister les fichiers du répertoire source/images
    const imagesDir = path.join(hexoRoot, 'source', 'images')
    
    // S'assurer que le répertoire existe
    await fs.mkdir(imagesDir, { recursive: true })
    
    const files = await listFiles(imagesDir, hexoRoot)
    
    return NextResponse.json({ 
      files, 
      hexoRoot,
      message: 'Fichiers chargés avec succès'
    })
  } catch (error) {
    console.error('Erreur lors de la lecture des médias:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la lecture des médias', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File
    
    if (!file) {
      return NextResponse.json(
        { error: 'Aucun fichier fourni' },
        { status: 400 }
      )
    }
    
    // Trouver le répertoire racine du blog Hexo
    const hexoRoot = await findHexoRoot(process.cwd())
    const imagesDir = path.join(hexoRoot, 'source', 'images')
    
    // S'assurer que le répertoire existe
    await fs.mkdir(imagesDir, { recursive: true })
    
    // Générer un nom de fichier unique
    const timestamp = Date.now()
    const originalName = file.name
    const ext = path.extname(originalName)
    const baseName = path.basename(originalName, ext)
    const fileName = `${baseName}-${timestamp}${ext}`
    const filePath = path.join(imagesDir, fileName)
    
    // Convertir le fichier en buffer et l'écrire
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    await fs.writeFile(filePath, buffer)
    
    // Obtenir les informations du fichier
    const fileInfo = await getFileInfo(filePath, hexoRoot)
    
    return NextResponse.json({ 
      success: true, 
      file: fileInfo,
      message: 'Fichier téléversé avec succès'
    })
  } catch (error) {
    console.error('Erreur lors du téléversement du fichier:', error)
    return NextResponse.json(
      { error: 'Erreur lors du téléversement du fichier', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const filePath = searchParams.get('path')
    
    if (!filePath) {
      return NextResponse.json(
        { error: 'Chemin du fichier manquant' },
        { status: 400 }
      )
    }
    
    // Trouver le répertoire racine du blog Hexo
    const hexoRoot = await findHexoRoot(process.cwd())
    const fullPath = path.join(hexoRoot, decodeURIComponent(filePath))
    
    // Supprimer le fichier
    await fs.unlink(fullPath)
    
    return NextResponse.json({ 
      success: true, 
      message: 'Fichier supprimé avec succès'
    })
  } catch (error) {
    console.error('Erreur lors de la suppression du fichier:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la suppression du fichier', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

// Obtenir le type de contenu en fonction de l'extension
function getContentType(ext: string): string {
  const contentTypes: { [key: string]: string } = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.webp': 'image/webp',
    '.mp4': 'video/mp4',
    '.avi': 'video/avi',
    '.mov': 'video/quicktime',
    '.wmv': 'video/x-ms-wmv',
    '.flv': 'video/x-flv',
    '.mp3': 'audio/mpeg',
    '.wav': 'audio/wav',
    '.ogg': 'audio/ogg',
    '.flac': 'audio/flac',
    '.pdf': 'application/pdf',
    '.doc': 'application/msword',
    '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    '.txt': 'text/plain',
    '.md': 'text/markdown'
  }
  
  return contentTypes[ext.toLowerCase()] || 'application/octet-stream'
}