"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { 
  ArrowLeft, 
  Save, 
  Eye,
  Globe,
  Calendar,
  Loader2,
  AlertCircle,
  Edit3,
  Eye as Preview
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { MediaUploader } from "@/components/media/media-uploader"

// Dynamic import for MDEditor to avoid SSR issues
const MDEditor = dynamic(() => import("@uiw/react-md-editor"), { ssr: false })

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
  content: string
  template: string
  visibility: string
  relativePath: string
  views: number
  filePath: string
  hexoRoot: string
}

export default function EditPagePage() {
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()
  const slug = params.slug as string
  
  const [page, setPage] = useState<Page | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [previewMode, setPreviewMode] = useState(false)
  
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    content: '',
    excerpt: '',
    category: '',
    tags: '',
    status: 'Publié',
    publishedAt: '',
    template: 'page',
    visibility: 'Public'
  })

  useEffect(() => {
    if (slug) {
      fetchPage()
    }
  }, [slug])

  useEffect(() => {
    if (page) {
      setFormData({
        title: page.title,
        slug: page.slug,
        content: page.content,
        excerpt: page.excerpt,
        category: page.category,
        tags: page.tags.join(', '),
        status: page.status,
        publishedAt: page.date,
        template: page.template,
        visibility: page.visibility
      })
    }
  }, [page])

  const fetchPage = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/pages/${slug}`)
      if (!response.ok) {
        throw new Error('Erreur lors de la récupération de la page')
      }
      const data = await response.json()
      setPage(data.page)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur inconnue')
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleMediaInsert = (code: string) => {
    // Insérer le code média dans le contenu MDEditor
    setFormData(prev => ({
      ...prev,
      content: prev.content + '\n\n' + code
    }))
  }

  const handleSave = async () => {
    if (!formData.title.trim()) {
      toast({
        title: "Erreur",
        description: "Le titre est obligatoire",
        variant: "destructive"
      })
      return
    }

    try {
      setSaving(true)
      const response = await fetch(`/api/pages/${slug}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          title: formData.title,
          newSlug: formData.slug,
          content: formData.content,
          excerpt: formData.excerpt,
          category: formData.category,
          tags: formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag),
          status: formData.status,
          publishedAt: formData.publishedAt
        })
      })

      if (!response.ok) {
        throw new Error('Erreur lors de la mise à jour')
      }

      const data = await response.json()
      
      toast({
        title: "Succès",
        description: "La page a été mise à jour avec succès"
      })

      // Si le slug a changé, rediriger vers la nouvelle URL
      if (data.newSlug && data.newSlug !== slug) {
        router.push(`/pages/${data.newSlug}`)
      } else {
        // Rafraîchir les données
        fetchPage()
      }
    } catch (err) {
      toast({
        title: "Erreur",
        description: err instanceof Error ? err.message : 'Erreur lors de la sauvegarde',
        variant: "destructive"
      })
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Chargement...</span>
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
            onClick={() => router.back()} 
            variant="outline" 
            className="mt-2"
          >
            Retour
          </Button>
        </div>
      </div>
    )
  }

  if (!page) {
    return (
      <div className="p-6">
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <h3 className="text-yellow-800 font-semibold">Non trouvé</h3>
          <p className="text-yellow-600">La page demandée n'existe pas.</p>
          <Button 
            onClick={() => router.back()} 
            variant="outline" 
            className="mt-2"
          >
            Retour
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            onClick={() => router.back()}
            className="gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Retour
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-3xl font-bold text-slate-900">
                Modifier la page
              </h1>
              <Badge 
                variant={page.status === "Publié" ? "default" : "secondary"}
                className={page.status === "Publié" 
                  ? "bg-green-100 text-green-800 hover:bg-green-200" 
                  : "bg-slate-100 text-slate-800 hover:bg-slate-200"
                }
              >
                {page.status}
              </Badge>
              <Badge variant="outline">
                Page
              </Badge>
            </div>
            <p className="text-slate-600 mt-1">Modification de la page statique</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link href={`/pages/${page.slug}`}>
            <Button variant="outline" className="gap-2">
              <Eye className="h-4 w-4" />
              Voir
            </Button>
          </Link>
          <Link href={`/${page.slug}`} target="_blank">
            <Button variant="outline" className="gap-2">
              <Globe className="h-4 w-4" />
              Voir sur le site
            </Button>
          </Link>
          <Button 
            onClick={handleSave} 
            disabled={saving}
            className="gap-2"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Sauvegarder
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-3 space-y-6">
          {/* Title and Slug */}
          <Card className="border-slate-200">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-slate-900">
                Informations de base
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="title">Titre *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => handleInputChange('title', e.target.value)}
                  placeholder="Titre de la page"
                  className="mt-1"
                />
              </div>
              
              <div>
                <Label htmlFor="slug">Slug</Label>
                <Input
                  id="slug"
                  value={formData.slug}
                  onChange={(e) => handleInputChange('slug', e.target.value)}
                  placeholder="slug-de-la-page"
                  className="mt-1"
                />
              </div>
            </CardContent>
          </Card>

          {/* Content */}
          <Card className="border-slate-200">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-slate-900">
                Contenu
              </CardTitle>
              <div className="flex items-center justify-between">
                <CardDescription className="text-slate-600">
                  Contenu au format Markdown
                </CardDescription>
                <div className="flex gap-2">
                  <Button
                    variant={previewMode ? "outline" : "default"}
                    size="sm"
                    onClick={() => setPreviewMode(false)}
                  >
                    <Edit3 className="h-3 w-3 mr-1" />
                    Édition
                  </Button>
                  <Button
                    variant={previewMode ? "default" : "outline"}
                    size="sm"
                    onClick={() => setPreviewMode(true)}
                  >
                    <Preview className="h-3 w-3 mr-1" />
                    Aperçu
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div data-color-mode="light">
                <MDEditor
                  value={formData.content}
                  onChange={(value) => handleInputChange('content', value || "")}
                  height={600}
                  visibleDragbar={false}
                  preview={previewMode ? "preview" : "edit"}
                  hideToolbar={false}
                  textareaProps={{
                    placeholder: "Contenu de la page en Markdown...",
                  }}
                />
              </div>
            </CardContent>
          </Card>

          {/* Excerpt */}
          <Card className="border-slate-200">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-slate-900">
                Extrait
              </CardTitle>
              <CardDescription className="text-slate-600">
                Court description de la page (optionnel)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                value={formData.excerpt}
                onChange={(e) => handleInputChange('excerpt', e.target.value)}
                placeholder="Extrait de la page..."
                className="min-h-[100px]"
              />
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Media Uploader */}
          <MediaUploader 
            postId={slug} 
            onMediaInsert={handleMediaInsert}
          />

          {/* Frontmatter Card */}
          <Card className="border-slate-200">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-slate-900">
                Frontmatter
              </CardTitle>
              <CardDescription className="text-slate-600">
                Métadonnées de la page
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="category">Catégorie</Label>
                <Input
                  id="category"
                  value={formData.category}
                  onChange={(e) => handleInputChange('category', e.target.value)}
                  placeholder="Catégorie"
                  className="mt-1"
                />
              </div>
              
              <div>
                <Label htmlFor="tags">Tags</Label>
                <Input
                  id="tags"
                  value={formData.tags}
                  onChange={(e) => handleInputChange('tags', e.target.value)}
                  placeholder="tag1, tag2, tag3"
                  className="mt-1"
                />
              </div>
              
              <div>
                <Label htmlFor="publishedAt">Date de publication</Label>
                <Input
                  id="publishedAt"
                  type="date"
                  value={formData.publishedAt}
                  onChange={(e) => handleInputChange('publishedAt', e.target.value)}
                  className="mt-1"
                />
              </div>
              
              <div>
                <Label htmlFor="template">Template</Label>
                <Input
                  id="template"
                  value={formData.template}
                  onChange={(e) => handleInputChange('template', e.target.value)}
                  placeholder="page"
                  className="mt-1"
                />
              </div>
              
              <div>
                <Label htmlFor="status">Statut</Label>
                <select
                  id="status"
                  value={formData.status}
                  onChange={(e) => handleInputChange('status', e.target.value)}
                  className="w-full mt-1 px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Publié">Publié</option>
                  <option value="Brouillon">Brouillon</option>
                </select>
              </div>
              
              <div>
                <Label htmlFor="visibility">Visibilité</Label>
                <select
                  id="visibility"
                  value={formData.visibility}
                  onChange={(e) => handleInputChange('visibility', e.target.value)}
                  className="w-full mt-1 px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Public">Public</option>
                  <option value="Privé">Privé</option>
                </select>
              </div>
            </CardContent>
          </Card>

          {/* File Info Card */}
          <Card className="border-slate-200">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-slate-900">
                Informations du fichier
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div>
                <span className="text-sm text-slate-600">Type:</span>
                <Badge variant="outline" className="ml-2">
                  Page
                </Badge>
              </div>
              
              <div>
                <span className="text-sm text-slate-600">Chemin relatif:</span>
                <code className="block bg-slate-100 px-2 py-1 rounded text-xs mt-1">
                  {page.relativePath}
                </code>
              </div>
            </CardContent>
          </Card>

          {/* Warning Card */}
          <Card className="border-orange-200 bg-orange-50">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-orange-800 flex items-center gap-2">
                <AlertCircle className="h-5 w-5" />
                Important
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-orange-700">
                Les modifications seront appliquées directement au fichier Markdown. 
                Assurez-vous de sauvegarder régulièrement votre travail.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}