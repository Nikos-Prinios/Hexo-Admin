"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { 
  ArrowLeft, 
  Edit2, 
  Calendar,
  User,
  Folder,
  Tag,
  Eye,
  Loader2
} from "lucide-react"

interface Post {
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
  type: string
  relativePath: string
  views: number
  comments: number
  filePath: string
  hexoRoot: string
}

export default function PostPage() {
  const params = useParams()
  const router = useRouter()
  const slug = params.slug as string
  
  const [post, setPost] = useState<Post | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (slug) {
      fetchPost()
    }
  }, [slug])

  const fetchPost = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/posts/${slug}`)
      if (!response.ok) {
        throw new Error('Erreur lors de la récupération de l\'article/page')
      }
      const data = await response.json()
      setPost(data.post)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur inconnue')
    } finally {
      setLoading(false)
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

  if (!post) {
    return (
      <div className="p-6">
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <h3 className="text-yellow-800 font-semibold">Non trouvé</h3>
          <p className="text-yellow-600">L'article/page demandé n'existe pas.</p>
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
              <h1 className="text-3xl font-bold text-slate-900">{post.title}</h1>
              <Badge 
                variant={post.status === "Publié" ? "default" : "secondary"}
                className={post.status === "Publié" 
                  ? "bg-green-100 text-green-800 hover:bg-green-200" 
                  : "bg-slate-100 text-slate-800 hover:bg-slate-200"
                }
              >
                {post.status}
              </Badge>
              <Badge variant="outline">
                {post.type === 'post' ? 'Article' : 'Page'}
              </Badge>
            </div>
            <p className="text-slate-600 mt-1">
              {post.type === 'post' ? 'Article de blog' : 'Page statique'}
            </p>
          </div>
        </div>
        <Link href={`/posts/${post.slug}/edit`}>
          <Button className="gap-2">
            <Edit2 className="h-4 w-4" />
            Modifier
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-3 space-y-6">
          {/* Content Card */}
          <Card className="border-slate-200">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-slate-900">
                Contenu
              </CardTitle>
              <CardDescription className="text-slate-600">
                {post.type === 'post' ? 'Contenu de l\'article' : 'Contenu de la page'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="prose prose-slate max-w-none">
                <div className="whitespace-pre-wrap bg-slate-50 p-4 rounded-lg border border-slate-200">
                  {post.content}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Excerpt Card */}
          {post.excerpt && (
            <Card className="border-slate-200">
              <CardHeader>
                <CardTitle className="text-lg font-semibold text-slate-900">
                  Extrait
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-700 italic">{post.excerpt}</p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Frontmatter Card */}
          <Card className="border-slate-200">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-slate-900">
                Frontmatter
              </CardTitle>
              <CardDescription className="text-slate-600">
                Métadonnées de l'article/page
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-slate-500" />
                <span className="text-sm text-slate-600">Date:</span>
                <span className="text-sm font-medium text-slate-900">{post.date}</span>
              </div>
              
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-slate-500" />
                <span className="text-sm text-slate-600">Auteur:</span>
                <span className="text-sm font-medium text-slate-900">{post.author}</span>
              </div>
              
              <div className="flex items-center gap-2">
                <Folder className="h-4 w-4 text-slate-500" />
                <span className="text-sm text-slate-600">Catégorie:</span>
                <Badge variant="outline" className="text-xs">
                  {post.category}
                </Badge>
              </div>
              
              {post.tags.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Tag className="h-4 w-4 text-slate-500" />
                    <span className="text-sm text-slate-600">Tags:</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {post.tags.map((tag, index) => (
                      <Badge key={index} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
              
              <Separator />
              
              <div className="space-y-2">
                <span className="text-sm text-slate-600">Chemin relatif:</span>
                <code className="block bg-slate-100 px-2 py-1 rounded text-xs">
                  {post.relativePath}
                </code>
              </div>
            </CardContent>
          </Card>

          {/* Stats Card */}
          <Card className="border-slate-200">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-slate-900">
                Statistiques
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Eye className="h-4 w-4 text-slate-500" />
                  <span className="text-sm text-slate-600">Vues:</span>
                </div>
                <span className="text-sm font-medium text-slate-900">
                  {post.views.toLocaleString()}
                </span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">Commentaires:</span>
                <span className="text-sm font-medium text-slate-900">
                  {post.comments}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Actions Card */}
          <Card className="border-slate-200">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-slate-900">
                Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Link href={`/posts/${post.slug}/edit`} className="w-full">
                <Button className="w-full gap-2">
                  <Edit2 className="h-4 w-4" />
                  Modifier
                </Button>
              </Link>
              
              {post.type === 'post' && (
                <Link href={`/posts`} className="w-full">
                  <Button variant="outline" className="w-full">
                    Voir tous les articles
                  </Button>
                </Link>
              )}
              
              {post.type === 'page' && (
                <Link href={`/pages`} className="w-full">
                  <Button variant="outline" className="w-full">
                    Voir toutes les pages
                  </Button>
                </Link>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}