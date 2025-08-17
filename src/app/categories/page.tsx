"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { 
  Search, 
  Plus, 
  MoreHorizontal, 
  Edit2, 
  Trash2, 
  FolderOpen,
  FileText,
  Calendar,
  Hash
} from "lucide-react"

const categories = [
  {
    id: 1,
    name: "Développement",
    slug: "developpement",
    description: "Articles sur le développement web et logiciel",
    postCount: 12,
    color: "#3B82F6",
    createdAt: "2024-01-01"
  },
  {
    id: 2,
    name: "Design",
    slug: "design",
    description: "Design UI/UX et graphisme",
    postCount: 8,
    color: "#8B5CF6",
    createdAt: "2024-01-02"
  },
  {
    id: 3,
    name: "DevOps",
    slug: "devops",
    description: "Déploiement, CI/CD et infrastructure",
    postCount: 6,
    color: "#10B981",
    createdAt: "2024-01-03"
  },
  {
    id: 4,
    name: "Tutoriels",
    slug: "tutoriels",
    description: "Guides et tutoriels pas à pas",
    postCount: 15,
    color: "#F59E0B",
    createdAt: "2024-01-04"
  },
  {
    id: 5,
    name: "Actualités",
    slug: "actualites",
    description: "Nouvelles et tendances du secteur",
    postCount: 9,
    color: "#EF4444",
    createdAt: "2024-01-05"
  }
]

export default function CategoriesPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [filteredCategories, setFilteredCategories] = useState(categories)
  const [newCategory, setNewCategory] = useState({
    name: "",
    slug: "",
    description: "",
    color: "#3B82F6"
  })

  const handleSearch = (value: string) => {
    setSearchTerm(value)
    const filtered = categories.filter(category =>
      category.name.toLowerCase().includes(value.toLowerCase()) ||
      category.description.toLowerCase().includes(value.toLowerCase())
    )
    setFilteredCategories(filtered)
  }

  const handleNameChange = (name: string) => {
    setNewCategory({
      ...newCategory,
      name,
      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")
    })
  }

  const handleCreateCategory = () => {
    console.log("Creating category:", newCategory)
    // Here you would typically save the category
    setNewCategory({
      name: "",
      slug: "",
      description: "",
      color: "#3B82F6"
    })
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Catégories</h1>
          <p className="text-slate-600 mt-1">Gérez les catégories de votre blog</p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
              <Plus className="mr-2 h-4 w-4" />
              Nouvelle catégorie
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Créer une nouvelle catégorie</DialogTitle>
              <DialogDescription>
                Ajoutez une nouvelle catégorie pour organiser vos articles.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Nom</Label>
                <Input
                  id="name"
                  value={newCategory.name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder="Nom de la catégorie"
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="slug">Slug</Label>
                <Input
                  id="slug"
                  value={newCategory.slug}
                  onChange={(e) => setNewCategory({...newCategory, slug: e.target.value})}
                  placeholder="slug-de-la-categorie"
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={newCategory.description}
                  onChange={(e) => setNewCategory({...newCategory, description: e.target.value})}
                  placeholder="Description de la catégorie"
                  className="mt-1"
                  rows={3}
                />
              </div>
              <div>
                <Label htmlFor="color">Couleur</Label>
                <div className="flex items-center gap-2 mt-1">
                  <Input
                    id="color"
                    type="color"
                    value={newCategory.color}
                    onChange={(e) => setNewCategory({...newCategory, color: e.target.value})}
                    className="w-16 h-10 p-1"
                  />
                  <Input
                    value={newCategory.color}
                    onChange={(e) => setNewCategory({...newCategory, color: e.target.value})}
                    placeholder="#3B82F6"
                    className="flex-1"
                  />
                </div>
              </div>
              <Button onClick={handleCreateCategory} className="w-full">
                Créer la catégorie
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-slate-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Total catégories</p>
                <p className="text-2xl font-bold text-slate-900">{categories.length}</p>
              </div>
              <FolderOpen className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-slate-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Articles classés</p>
                <p className="text-2xl font-bold text-slate-900">
                  {categories.reduce((sum, cat) => sum + cat.postCount, 0)}
                </p>
              </div>
              <FileText className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-slate-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Moyenne par catégorie</p>
                <p className="text-2xl font-bold text-slate-900">
                  {Math.round(categories.reduce((sum, cat) => sum + cat.postCount, 0) / categories.length)}
                </p>
              </div>
              <Hash className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Categories List */}
      <Card className="border-slate-200">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-slate-900">
            Liste des catégories
          </CardTitle>
          <CardDescription className="text-slate-600">
            Toutes vos catégories et leurs statistiques
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 mb-6">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 h-4 w-4" />
              <Input
                placeholder="Rechercher une catégorie..."
                value={searchTerm}
                onChange={(e) => handleSearch(e.target.value)}
                className="pl-10 bg-slate-50 border-slate-200 focus-visible:ring-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCategories.map((category) => (
              <Card key={category.id} className="border-slate-200 hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div 
                        className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold"
                        style={{ backgroundColor: category.color }}
                      >
                        {category.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <h3 className="font-semibold text-slate-900">{category.name}</h3>
                        <p className="text-sm text-slate-500">/{category.slug}</p>
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem className="flex items-center gap-2">
                          <Edit2 className="h-4 w-4" />
                          Modifier
                        </DropdownMenuItem>
                        <DropdownMenuItem className="flex items-center gap-2 text-red-600">
                          <Trash2 className="h-4 w-4" />
                          Supprimer
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                  
                  <p className="text-sm text-slate-600 mb-3 line-clamp-2">
                    {category.description}
                  </p>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 text-sm text-slate-500">
                      <div className="flex items-center gap-1">
                        <FileText className="h-3 w-3" />
                        <span>{category.postCount} articles</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        <span>{category.createdAt}</span>
                      </div>
                    </div>
                    <div 
                      className="w-4 h-4 rounded-full border-2 border-slate-300"
                      style={{ backgroundColor: category.color }}
                    />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}