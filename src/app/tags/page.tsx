"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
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
  Hash,
  FileText,
  Calendar,
  TrendingUp
} from "lucide-react"

const tags = [
  {
    id: 1,
    name: "Next.js",
    slug: "nextjs",
    postCount: 8,
    color: "#000000",
    createdAt: "2024-01-01"
  },
  {
    id: 2,
    name: "React",
    slug: "react",
    postCount: 12,
    color: "#61DAFB",
    createdAt: "2024-01-01"
  },
  {
    id: 3,
    name: "TypeScript",
    slug: "typescript",
    postCount: 6,
    color: "#3178C6",
    createdAt: "2024-01-02"
  },
  {
    id: 4,
    name: "Node.js",
    slug: "nodejs",
    postCount: 9,
    color: "#339933",
    createdAt: "2024-01-02"
  },
  {
    id: 5,
    name: "CSS",
    slug: "css",
    postCount: 15,
    color: "#1572B6",
    createdAt: "2024-01-03"
  },
  {
    id: 6,
    name: "JavaScript",
    slug: "javascript",
    postCount: 18,
    color: "#F7DF1E",
    createdAt: "2024-01-03"
  },
  {
    id: 7,
    name: "Tailwind CSS",
    slug: "tailwind-css",
    postCount: 7,
    color: "#06B6D4",
    createdAt: "2024-01-04"
  },
  {
    id: 8,
    name: "API",
    slug: "api",
    postCount: 5,
    color: "#FF6B6B",
    createdAt: "2024-01-04"
  },
  {
    id: 9,
    name: "Database",
    slug: "database",
    postCount: 4,
    color: "#4ECDC4",
    createdAt: "2024-01-05"
  },
  {
    id: 10,
    name: "Git",
    slug: "git",
    postCount: 6,
    color: "#F05032",
    createdAt: "2024-01-05"
  }
]

export default function TagsPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [filteredTags, setFilteredTags] = useState(tags)
  const [newTag, setNewTag] = useState({
    name: "",
    slug: "",
    color: "#000000"
  })

  const handleSearch = (value: string) => {
    setSearchTerm(value)
    const filtered = tags.filter(tag =>
      tag.name.toLowerCase().includes(value.toLowerCase())
    )
    setFilteredTags(filtered)
  }

  const handleNameChange = (name: string) => {
    setNewTag({
      ...newTag,
      name,
      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")
    })
  }

  const handleCreateTag = () => {
    console.log("Creating tag:", newTag)
    // Here you would typically save the tag
    setNewTag({
      name: "",
      slug: "",
      color: "#000000"
    })
  }

  const getTagStyle = (color: string) => {
    return {
      backgroundColor: color + "20",
      color: color,
      borderColor: color + "40"
    }
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Tags</h1>
          <p className="text-slate-600 mt-1">Gérez les tags de votre blog</p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
              <Plus className="mr-2 h-4 w-4" />
              Nouveau tag
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Créer un nouveau tag</DialogTitle>
              <DialogDescription>
                Ajoutez un nouveau tag pour étiqueter vos articles.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label htmlFor="name" className="text-sm font-medium text-slate-700">
                  Nom
                </label>
                <Input
                  id="name"
                  value={newTag.name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder="Nom du tag"
                  className="mt-1"
                />
              </div>
              <div>
                <label htmlFor="slug" className="text-sm font-medium text-slate-700">
                  Slug
                </label>
                <Input
                  id="slug"
                  value={newTag.slug}
                  onChange={(e) => setNewTag({...newTag, slug: e.target.value})}
                  placeholder="slug-du-tag"
                  className="mt-1"
                />
              </div>
              <div>
                <label htmlFor="color" className="text-sm font-medium text-slate-700">
                  Couleur
                </label>
                <div className="flex items-center gap-2 mt-1">
                  <Input
                    id="color"
                    type="color"
                    value={newTag.color}
                    onChange={(e) => setNewTag({...newTag, color: e.target.value})}
                    className="w-16 h-10 p-1"
                  />
                  <Input
                    value={newTag.color}
                    onChange={(e) => setNewTag({...newTag, color: e.target.value})}
                    placeholder="#000000"
                    className="flex-1"
                  />
                </div>
              </div>
              <Button onClick={handleCreateTag} className="w-full">
                Créer le tag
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
                <p className="text-sm text-slate-600">Total tags</p>
                <p className="text-2xl font-bold text-slate-900">{tags.length}</p>
              </div>
              <Hash className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-slate-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Articles étiquetés</p>
                <p className="text-2xl font-bold text-slate-900">
                  {tags.reduce((sum, tag) => sum + tag.postCount, 0)}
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
                <p className="text-sm text-slate-600">Tag le plus populaire</p>
                <p className="text-2xl font-bold text-slate-900">
                  {tags.reduce((prev, current) => 
                    prev.postCount > current.postCount ? prev : current
                  ).name}
                </p>
              </div>
              <TrendingUp className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tags List */}
      <Card className="border-slate-200">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-slate-900">
            Liste des tags
          </CardTitle>
          <CardDescription className="text-slate-600">
            Tous vos tags et leur popularité
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 mb-6">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 h-4 w-4" />
              <Input
                placeholder="Rechercher un tag..."
                value={searchTerm}
                onChange={(e) => handleSearch(e.target.value)}
                className="pl-10 bg-slate-50 border-slate-200 focus-visible:ring-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredTags.map((tag) => (
              <Card key={tag.id} className="border-slate-200 hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge 
                          variant="secondary" 
                          className="text-sm"
                          style={getTagStyle(tag.color)}
                        >
                          {tag.name}
                        </Badge>
                      </div>
                      <p className="text-sm text-slate-500">/{tag.slug}</p>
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
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 text-sm text-slate-500">
                      <div className="flex items-center gap-1">
                        <FileText className="h-3 w-3" />
                        <span>{tag.postCount} articles</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        <span>{tag.createdAt}</span>
                      </div>
                    </div>
                    <div 
                      className="w-4 h-4 rounded-full border-2 border-slate-300"
                      style={{ backgroundColor: tag.color }}
                    />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Popular Tags Cloud */}
          <div className="mt-8">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Nuage de tags populaires</h3>
            <div className="flex flex-wrap gap-2">
              {tags
                .sort((a, b) => b.postCount - a.postCount)
                .slice(0, 15)
                .map((tag) => (
                  <Badge 
                    key={tag.id}
                    variant="secondary"
                    className="cursor-pointer hover:shadow-md transition-shadow"
                    style={{
                      ...getTagStyle(tag.color),
                      fontSize: `${Math.min(0.875 + (tag.postCount / 20), 1.25)}rem`
                    }}
                  >
                    {tag.name} ({tag.postCount})
                  </Badge>
                ))
              }
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}