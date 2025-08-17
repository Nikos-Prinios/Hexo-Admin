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

// Parser le fichier de configuration YAML simple
function parseConfig(content: string): any {
  const config: any = {}
  const lines = content.split('\n')
  
  for (const line of lines) {
    const trimmed = line.trim()
    if (trimmed.startsWith('#') || trimmed === '') continue
    
    const colonIndex = trimmed.indexOf(':')
    if (colonIndex > 0) {
      const key = trimmed.substring(0, colonIndex).trim()
      let value = trimmed.substring(colonIndex + 1).trim()
      
      // Supprimer les guillemets si présents
      if (value.startsWith('"') && value.endsWith('"')) {
        value = value.substring(1, value.length - 1)
      } else if (value.startsWith("'") && value.endsWith("'")) {
        value = value.substring(1, value.length - 1)
      }
      
      // Convertir les valeurs booléennes et numériques
      if (value === 'true') {
        config[key] = true
      } else if (value === 'false') {
        config[key] = false
      } else if (!isNaN(Number(value))) {
        config[key] = Number(value)
      } else {
        config[key] = value
      }
    }
  }
  
  return config
}

// Convertir l'objet en YAML simple
function stringifyConfig(obj: any): string {
  const lines: string[] = []
  
  for (const [key, value] of Object.entries(obj)) {
    if (typeof value === 'string') {
      lines.push(`${key}: "${value}"`)
    } else if (typeof value === 'boolean') {
      lines.push(`${key}: ${value}`)
    } else if (typeof value === 'number') {
      lines.push(`${key}: ${value}`)
    } else if (Array.isArray(value)) {
      lines.push(`${key}:`)
      for (const item of value) {
        lines.push(`  - ${item}`)
      }
    } else if (typeof value === 'object' && value !== null) {
      lines.push(`${key}:`)
      for (const [subKey, subValue] of Object.entries(value)) {
        if (typeof subValue === 'string') {
          lines.push(`  ${subKey}: "${subValue}"`)
        } else {
          lines.push(`  ${subKey}: ${subValue}`)
        }
      }
    }
  }
  
  return lines.join('\n')
}

export async function GET(request: NextRequest) {
  try {
    // Trouver le répertoire racine du blog Hexo
    const hexoRoot = await findHexoRoot(process.cwd())
    const configPath = path.join(hexoRoot, '_config.yml')
    
    // Lire le fichier de configuration
    const configContent = await fs.readFile(configPath, 'utf-8')
    const config = parseConfig(configContent)
    
    return NextResponse.json({ 
      config, 
      hexoRoot,
      message: 'Configuration chargée avec succès'
    })
  } catch (error) {
    console.error('Erreur lors de la lecture de la configuration:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la lecture de la configuration', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { config } = body
    
    if (!config) {
      return NextResponse.json(
        { error: 'Configuration manquante' },
        { status: 400 }
      )
    }
    
    // Trouver le répertoire racine du blog Hexo
    const hexoRoot = await findHexoRoot(process.cwd())
    const configPath = path.join(hexoRoot, '_config.yml')
    
    // Convertir la configuration en YAML
    const configYaml = stringifyConfig(config)
    
    // Écrire le fichier de configuration
    await fs.writeFile(configPath, configYaml, 'utf-8')
    
    // Créer une sauvegarde
    const backupPath = path.join(hexoRoot, '_config.yml.backup')
    await fs.copyFile(configPath, backupPath)
    
    return NextResponse.json({ 
      success: true, 
      message: 'Configuration sauvegardée avec succès',
      hexoRoot 
    })
  } catch (error) {
    console.error('Erreur lors de la sauvegarde de la configuration:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la sauvegarde de la configuration', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}