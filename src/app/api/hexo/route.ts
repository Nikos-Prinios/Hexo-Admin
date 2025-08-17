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

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { command, options = {} } = body

    // Trouver le répertoire racine du blog Hexo
    const hexoRoot = await findHexoRoot(process.cwd())

    let cmd = ''
    let output = ''

    switch (command) {
      case 'generate':
        cmd = `cd "${hexoRoot}" && hexo generate`
        break
      case 'deploy':
        cmd = `cd "${hexoRoot}" && hexo deploy`
        break
      case 'serve':
        const port = options.port || 4000
        cmd = `cd "${hexoRoot}" && hexo serve -p ${port}`
        break
      case 'clean':
        cmd = `cd "${hexoRoot}" && hexo clean`
        break
      case 'new':
        if (!options.title) {
          return NextResponse.json(
            { error: 'Le titre est requis pour créer un nouvel article' },
            { status: 400 }
          )
        }
        const layout = options.layout || 'post'
        cmd = `cd "${hexoRoot}" && hexo new ${layout} "${options.title}"`
        break
      default:
        return NextResponse.json(
          { error: 'Commande non reconnue' },
          { status: 400 }
        )
    }

    // Exécuter la commande
    const { stdout, stderr } = await execAsync(cmd)
    
    output = stdout
    if (stderr) {
      output += '\n' + stderr
    }

    return NextResponse.json({
      success: true,
      command,
      output,
      hexoRoot,
      message: `Commande '${command}' exécutée avec succès`
    })

  } catch (error) {
    console.error('Erreur lors de l\'exécution de la commande Hexo:', error)
    return NextResponse.json(
      { 
        error: 'Erreur lors de l\'exécution de la commande Hexo', 
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}