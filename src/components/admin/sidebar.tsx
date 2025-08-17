"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { 
  LayoutDashboard, 
  FileText, 
  Image, 
  FolderOpen, 
  Settings, 
  Tag,
  File,
  Palette,
  BarChart3,
  Terminal,
  ExternalLink
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

const navigation = [
  { name: "Tableau de bord", href: "/", icon: LayoutDashboard },
  { name: "Articles", href: "/posts", icon: FileText },
  { name: "Pages", href: "/pages", icon: File },
  { name: "Médias", href: "/media", icon: Image },
  { name: "Tags", href: "/tags", icon: Tag },
  { name: "Paramètres", href: "/settings", icon: Settings },
]

export function Sidebar() {
  const pathname = usePathname()

  const handleHexoCommand = async (command: string) => {
    try {
      const response = await fetch('/api/hexo', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ command })
      })

      const data = await response.json()
      
      if (data.success) {
        alert(`Commande exécutée avec succès!\n\n${data.output}`)
      } else {
        alert(`Erreur: ${data.error}`)
      }
    } catch (error) {
      alert(`Erreur lors de l'exécution de la commande: ${error}`)
    }
  }

  return (
    <div className="flex h-full w-64 flex-col bg-gradient-to-b from-slate-900 to-slate-800 border-r border-slate-700">
      <div className="flex h-16 items-center px-6 border-b border-slate-700">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">H</span>
          </div>
          <h1 className="text-xl font-bold text-white">Hexo Admin</h1>
        </div>
      </div>
      
      <nav className="flex-1 space-y-1 px-3 py-4">
        {navigation.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200",
                isActive
                  ? "bg-blue-600 text-white shadow-lg"
                  : "text-slate-300 hover:bg-slate-700 hover:text-white"
              )}
            >
              <item.icon className="h-5 w-5" />
              {item.name}
            </Link>
          )
        })}
      </nav>

      {/* Hexo Commands */}
      <div className="px-3 pb-4">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <span className="w-full flex items-center justify-start gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 bg-slate-800 border border-slate-600 text-slate-300 hover:bg-slate-700 hover:text-white cursor-pointer">
              <Terminal className="h-4 w-4" />
              Commandes Hexo
            </span>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 z-50 bg-white shadow-md">
            <DropdownMenuItem onClick={() => handleHexoCommand('generate')}>
              <Terminal className="mr-2 h-4 w-4" />
              Générer le site
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleHexoCommand('deploy')}>
              <ExternalLink className="mr-2 h-4 w-4" />
              Déployer
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleHexoCommand('serve')}>
              <ExternalLink className="mr-2 h-4 w-4" />
              Lancer le serveur
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleHexoCommand('clean')}>
              <Terminal className="mr-2 h-4 w-4" />
              Nettoyer
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="border-t border-slate-700 p-4">
        <div className="bg-slate-800 rounded-lg p-3">
          <p className="text-xs text-slate-400 mb-1">Version</p>
          <p className="text-sm font-medium text-white">1.0.0</p>
        </div>
      </div>
    </div>
  )
}