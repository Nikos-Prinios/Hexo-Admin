"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import dynamic from "next/dynamic"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { 
  ArrowLeft, 
  Save, 
  Eye, 
  Plus, 
  X,
  Calendar,
  Clock,
  FileText,
  Tag as TagIcon,
  FolderOpen,
  Loader2,
  CheckCircle,
  Edit3,
  Eye as Preview
} from "lucide-react"
import Link from "next/link"
import { MediaUploader } from "@/components/media/media-uploader"
import { useToast } from "@/hooks/use-toast"

// Dynamic import for MDEditor to avoid SSR issues
const MDEditor = dynamic(() => import("@uiw/react-md-editor"), { ssr: false })
const commands = dynamic(() => import("@uiw/react-md-editor/commands"), { ssr: false })

export default function NewPostPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [title, setTitle] = useState("")
  const [slug, setSlug] = useState("")
  const [content, setContent] = useState("")
  const [excerpt, setExcerpt] = useState("")
  const [category, setCategory] = useState("")
  const [tags, setTags] = useState<string[]>([])
  const [newTag, setNewTag] = useState("")
  const [status, setStatus] = useState("draft")
  const [editorMode, setEditorMode] = useState<"edit" | "preview" | "live">("edit")
  const [publishedAt, setPublishedAt] = useState("")
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [previewMode, setPreviewMode] = useState(false)
  const [tempPostId, setTempPostId] = useState("") // ID temporaire pour les médias

  // Générer un ID temporaire pour les médias au chargement du composant
  useEffect(() => {
    if (!tempPostId) {
      setTempPostId("temp_" + Date.now() + "_" + Math.random().toString(36).substr(2, 9))
    }
  }, [tempPostId])

  const categories = [
    "Développement",
    "Backend",
    "Frontend",
    "DevOps",
    "Design",
    "Tutoriels",
    "Actualités"
  ]

  const handleTitleChange = (value: string) => {
    setTitle(value)
    // Generate slug from title
    const slugValue = value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")
    setSlug(slugValue)
  }

  const handleAddTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim())) {
      setTags([...tags, newTag.trim()])
      setNewTag("")
    }
  }

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove))
  }

  const handleMediaInsert = (code: string) => {
    // Insérer le code média dans le contenu MDEditor
    // Pour MDEditor, on insère le code à la fin du contenu avec un saut de ligne
    setContent(prevContent => {
      return prevContent + '\n\n' + code
    })
  }

  const handleSave = async () => {
    if (!title.trim()) {
      alert("Veuillez remplir le titre")
      return
    }

    setLoading(true)
    try {
      const response = await fetch('/api/posts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: title.trim(),
          slug: slug.trim(),
          content: content.trim(),
          excerpt: excerpt.trim(),
          category: category || "Non catégorisé",
          tags: tags,
          status: status === "published" ? "Publié" : "Brouillon",
          publishedAt: publishedAt || new Date().toISOString(),
          useHexoNew: true // Utiliser la commande hexo new
        })
      })

      if (!response.ok) {
        throw new Error('Erreur lors de la création de l\'article')
      }

      const data = await response.json()
      setSuccess(true)
      
      // Rediriger après un court délai
      setTimeout(() => {
        router.push('/posts')
      }, 1500)

    } catch (error) {
      console.error('Erreur:', error)
      alert(error instanceof Error ? error.message : 'Erreur lors de la création de l\'article')
    } finally {
      setLoading(false)
    }
  }

  const handlePublish = () => {
    setStatus("published")
    setPublishedAt(new Date().toISOString().split('T')[0])
    handleSave()
  }

  if (success) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Article créé avec succès !</h2>
          <p className="text-slate-600">Redirection en cours...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/posts">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Nouvel article</h1>
          <p className="text-slate-600 mt-1">Créez un nouvel article pour votre blog</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Editor */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-slate-200">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Contenu
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="title" className="text-sm font-medium text-slate-700">
                  Titre
                </Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="Entrez le titre de l'article..."
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="slug" className="text-sm font-medium text-slate-700">
                  Slug
                </Label>
                <Input
                  id="slug"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="slug-de-l-article"
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="excerpt" className="text-sm font-medium text-slate-700">
                  Extrait
                </Label>
                <Textarea
                  id="excerpt"
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  placeholder="Courte description de l'article..."
                  className="mt-1"
                  rows={3}
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label className="text-sm font-medium text-slate-700">
                    Contenu
                  </Label>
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
                <div className="mt-1" data-color-mode="light">
                  <MDEditor
                    value={content}
                    onChange={(value) => setContent(value || "")}
                    height={600}
                    visibleDragbar={false}
                    preview={previewMode ? "preview" : "edit"}
                    hideToolbar={false}
                    textareaProps={{
                      placeholder: "Écrivez votre article en Markdown...",
                    }}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Media Uploader */}
          <MediaUploader 
            postId={tempPostId} 
            onMediaInsert={handleMediaInsert}
          />

          {/* Publish Settings */}
          <Card className="border-slate-200">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Publication
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-sm font-medium text-slate-700">
                  Statut
                </Label>
                <Select value={status} onValueChange={setStatus}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Brouillon</SelectItem>
                    <SelectItem value="published">Publié</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {status === "published" && (
                <div>
                  <Label className="text-sm font-medium text-slate-700">
                    Date de publication
                  </Label>
                  <Input
                    type="date"
                    value={publishedAt}
                    onChange={(e) => setPublishedAt(e.target.value)}
                    className="mt-1"
                  />
                </div>
              )}
            </CardContent>
          </Card>

          {/* Category */}
          <Card className="border-slate-200">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                <FolderOpen className="h-5 w-5" />
                Catégorie
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner une catégorie" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          {/* Tags */}
          <Card className="border-slate-200">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                <TagIcon className="h-5 w-5" />
                Tags
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  placeholder="Ajouter un tag..."
                  onKeyPress={(e) => e.key === 'Enter' && handleAddTag()}
                />
                <Button onClick={handleAddTag} size="icon" variant="outline">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              
              <div className="flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="gap-1">
                    {tag}
                    <X 
                      className="h-3 w-3 cursor-pointer hover:text-red-500" 
                      onClick={() => handleRemoveTag(tag)}
                    />
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <Card className="border-slate-200">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-slate-900">
                Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button 
                variant="outline" 
                onClick={() => setPreviewMode(!previewMode)}
                className="w-full"
              >
                <Eye className="mr-2 h-4 w-4" />
                {previewMode ? "Éditer" : "Aperçu"}
              </Button>
              
              <Button 
                variant="outline" 
                onClick={handleSave}
                disabled={loading}
                className="w-full"
              >
                {loading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Save className="mr-2 h-4 w-4" />
                )}
                Sauvegarder brouillon
              </Button>
              
              <Button 
                onClick={handlePublish}
                disabled={loading}
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
              >
                {loading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Save className="mr-2 h-4 w-4" />
                )}
                Publier
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}