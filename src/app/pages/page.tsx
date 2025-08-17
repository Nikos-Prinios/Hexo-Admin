"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { 
  Search, 
  Plus, 
  MoreHorizontal, 
  Edit2, 
  Trash2, 
  Eye,
  Calendar,
  Filter,
  FileText,
  Globe,
  Loader2
} from "lucide-react"

interface Page {
  id: string
  title: string
  slug: string
  status: string
  date: string
  author: string
  category: string
  tags: string[]
  excerpt: string
  template: string
  visibility: string
  relativePath: string
  filePath: string
  hexoRoot: string
}

export default function PagesPage() {
  const [pages, setPages] = useState<Page[]>([])
  const [filteredPages, setFilteredPages] = useState<Page[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchPages()
  }, [])

  useEffect(() => {
    if (pages.length > 0) {
      const filtered = pages.filter(page =>
        page.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        page.slug.toLowerCase().includes(searchTerm.toLowerCase())
      )
      setFilteredPages(filtered)
    }
  }, [searchTerm, pages])

  const fetchPages = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/pages')
      if (!response.ok) {
        throw new Error('Erreur lors de la récupération des pages')
      }
      const data = await response.json()
      setPages(data.pages || [])
      setFilteredPages(data.pages || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur inconnue')
    } finally {
      setLoading(false)
    }
  }

  const handleDeletePage = async (slug: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette page ?')) {
      return
    }

    try {
      const response = await fetch(`/api/pages/${slug}`, {
        method: 'DELETE'
      })

      if (!response.ok) {
        throw new Error('Erreur lors de la suppression de la page')
      }

      // Mettre à jour la liste des pages
      setPages(pages.filter(page => page.slug !== slug))
      setFilteredPages(filteredPages.filter(page => page.slug !== slug))
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Erreur lors de la suppression')
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Chargement des pages...</span>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <h3 className="text-red-800 font-semibold">Erreur</h3>
          <p className="text-red-600">{error}</p>
          <Button 
            onClick={fetchPages} 
            variant="outline" 
            className="mt-2"
          >
            Réessayer
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Pages</h1>
          <p className="text-slate-600 mt-1">Gérez toutes vos pages statiques</p>
        </div>
        <Link href="/pages/new">
          <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
            <Plus className="mr-2 h-4 w-4" />
            Nouvelle page
          </Button>
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border-slate-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Total pages</p>
                <p className="text-2xl font-bold text-slate-900">{pages.length}</p>
              </div>
              <FileText className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-slate-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Publiées</p>
                <p className="text-2xl font-bold text-slate-900">
                  {pages.filter(p => p.status === "Publié").length}
                </p>
              </div>
              <Globe className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-slate-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Brouillons</p>
                <p className="text-2xl font-bold text-slate-900">
                  {pages.filter(p => p.status === "Brouillon").length}
                </p>
              </div>
              <FileText className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Pages List */}
      <Card className="border-slate-200">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-slate-900">
            Liste des pages
          </CardTitle>
          <CardDescription className="text-slate-600">
            Toutes vos pages statiques
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 mb-6">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 h-4 w-4" />
              <Input
                placeholder="Rechercher une page..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-slate-50 border-slate-200 focus-visible:ring-blue-500"
              />
            </div>
            <Button variant="outline" className="gap-2">
              <Filter className="h-4 w-4" />
              Filtrer
            </Button>
          </div>

          {/* Pages Table */}
          <div className="rounded-md border border-slate-200">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50">
                  <TableHead className="font-semibold text-slate-700">Titre</TableHead>
                  <TableHead className="font-semibold text-slate-700">Slug</TableHead>
                  <TableHead className="font-semibold text-slate-700">Catégorie</TableHead>
                  <TableHead className="font-semibold text-slate-700">Statut</TableHead>
                  <TableHead className="font-semibold text-slate-700">Visibilité</TableHead>
                  <TableHead className="font-semibold text-slate-700">Date</TableHead>
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPages.map((page) => (
                  <TableRow key={page.id} className="hover:bg-slate-50">
                    <TableCell>
                      <div>
                        <h3 className="font-medium text-slate-900">{page.title}</h3>
                        <p className="text-sm text-slate-500">Template: {page.template}</p>
                        {page.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-1">
                            {page.tags.slice(0, 2).map((tag, index) => (
                              <Badge key={index} variant="secondary" className="text-xs">
                                {tag}
                              </Badge>
                            ))}
                            {page.tags.length > 2 && (
                              <Badge variant="secondary" className="text-xs">
                                +{page.tags.length - 2}
                              </Badge>
                            )}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <code className="bg-slate-100 px-2 py-1 rounded text-sm">
                        /{page.slug}
                      </code>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{page.category}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge 
                        variant={page.status === "Publié" ? "default" : "secondary"}
                        className={page.status === "Publié" 
                          ? "bg-green-100 text-green-800 hover:bg-green-200" 
                          : "bg-slate-100 text-slate-800 hover:bg-slate-200"
                        }
                      >
                        {page.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        {page.visibility === "Public" ? (
                          <Globe className="h-4 w-4 text-green-600" />
                        ) : (
                          <Globe className="h-4 w-4 text-orange-600" />
                        )}
                        <span className="text-sm">{page.visibility}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 text-sm text-slate-600">
                        <Calendar className="h-3 w-3" />
                        {page.date}
                      </div>
                    </TableCell>
                    
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <span className="h-8 w-8 p-0 flex items-center justify-center cursor-pointer">
                            <MoreHorizontal className="h-4 w-4" />
                          </span>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="z-50 bg-white shadow-md">
                          <DropdownMenuItem asChild>
                            <Link href={`/pages/${page.slug}`} className="flex items-center gap-2">
                              <Eye className="h-4 w-4" />
                              Voir
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link href={`/${page.slug}`} target="_blank" className="flex items-center gap-2">
                              <Globe className="h-4 w-4" />
                              Voir sur le site
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link href={`/pages/${page.slug}/edit`} className="flex items-center gap-2">
                              <Edit2 className="h-4 w-4" />
                              Modifier
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem 
                            className="flex items-center gap-2 text-red-600"
                            onClick={() => handleDeletePage(page.slug)}
                          >
                            <Trash2 className="h-4 w-4" />
                            Supprimer
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}