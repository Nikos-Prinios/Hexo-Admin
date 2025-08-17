"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { 
  FileText, 
  Eye, 
  MessageSquare, 
  TrendingUp, 
  Users,
  Calendar,
  ArrowUpRight,
  Plus,
  Loader2
} from "lucide-react"
import Link from "next/link"

interface Post {
  id: string
  title: string
  slug: string
  status: string
  date: string
  views: number
  comments: number
}

interface DashboardStats {
  totalPosts: number
  publishedPosts: number
  draftPosts: number
  recentPosts: Post[]
}

export function Dashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalPosts: 0,
    publishedPosts: 0,
    draftPosts: 0,
    recentPosts: []
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      
      // Récupérer les articles
      const postsResponse = await fetch('/api/posts')
      if (!postsResponse.ok) {
        throw new Error('Erreur lors de la récupération des articles')
      }
      const postsData = await postsResponse.json()
      
      const posts = postsData.posts || []
      const publishedPosts = posts.filter((p: Post) => p.status === "Publié")
      const draftPosts = posts.filter((p: Post) => p.status === "Brouillon")
      const recentPosts = posts.slice(0, 5) // Les 5 articles les plus récents

      setStats({
        totalPosts: posts.length,
        publishedPosts: publishedPosts.length,
        draftPosts: draftPosts.length,
        recentPosts
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur inconnue')
    } finally {
      setLoading(false)
    }
  }

  const statsData = [
    {
      title: "Articles publiés",
      value: stats.publishedPosts.toString(),
      change: stats.totalPosts > 0 ? `+${Math.round((stats.publishedPosts / stats.totalPosts) * 100)}%` : "0%",
      icon: FileText,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      title: "Brouillons",
      value: stats.draftPosts.toString(),
      change: stats.totalPosts > 0 ? `${Math.round((stats.draftPosts / stats.totalPosts) * 100)}%` : "0%",
      icon: FileText,
      color: "text-orange-600",
      bgColor: "bg-orange-50",
    },
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Chargement du tableau de bord...</span>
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
            onClick={fetchDashboardData} 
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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Tableau de bord</h1>
          <p className="text-slate-600 mt-1">Bienvenue sur votre interface d'administration Hexo</p>
        </div>
        <Link href="/posts/new">
          <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
            <Plus className="mr-2 h-4 w-4" />
            Nouvel article
          </Button>
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsData.map((stat) => (
          <Card key={stat.title} className="border-slate-200 hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">
                {stat.title}
              </CardTitle>
              <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                <stat.icon className={`h-4 w-4 ${stat.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">{stat.value}</div>
              <div className="flex items-center gap-1 text-xs text-green-600 mt-1">
                <TrendingUp className="h-3 w-3" />
                <span>{stat.change} ce mois</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Posts */}
        <Card className="border-slate-200">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-slate-900">
              Articles récents
            </CardTitle>
            <CardDescription className="text-slate-600">
              Vos derniers articles et leur statut
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats.recentPosts.map((post, index) => (
                <div key={post.id} className="flex items-center justify-between p-3 rounded-lg border border-slate-100 hover:bg-slate-50 transition-colors">
                  <div className="flex-1">
                    <h3 className="font-medium text-slate-900 text-sm">{post.title}</h3>
                    <div className="flex items-center gap-4 mt-1">
                      <div className="flex items-center gap-1 text-xs text-slate-500">
                        <Calendar className="h-3 w-3" />
                        <span>{post.date}</span>
                      </div>
                      <Badge 
                        variant={post.status === "Publié" ? "default" : "secondary"}
                        className={post.status === "Publié" 
                          ? "bg-green-100 text-green-800 hover:bg-green-200" 
                          : "bg-slate-100 text-slate-800 hover:bg-slate-200"
                        }
                      >
                        {post.status}
                      </Badge>
                    </div>
                  </div>
                  
                </div>
              ))}
              {stats.recentPosts.length === 0 && (
                <div className="text-center py-8 text-slate-500">
                  <FileText className="h-12 w-12 mx-auto mb-2 text-slate-300" />
                  <p>Aucun article trouvé</p>
                  <p className="text-sm">Commencez par créer votre premier article</p>
                </div>
              )}
            </div>
            <div className="mt-4">
              <Link href="/posts">
                <Button variant="outline" className="w-full">
                  Voir tous les articles
                  <ArrowUpRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card className="border-slate-200">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-slate-900">
              Actions rapides
            </CardTitle>
            <CardDescription className="text-slate-600">
              Accédez rapidement aux fonctionnalités courantes
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              <Link href="/posts/new">
                <Button variant="outline" className="w-full h-20 flex flex-col gap-2 hover:bg-slate-50">
                  <FileText className="h-6 w-6 text-blue-600" />
                  <span className="text-sm">Nouvel article</span>
                </Button>
              </Link>
              <Link href="/media">
                <Button variant="outline" className="w-full h-20 flex flex-col gap-2 hover:bg-slate-50">
                  <div className="h-6 w-6 bg-gradient-to-r from-green-500 to-blue-500 rounded flex items-center justify-center text-white text-xs font-bold">
                    IMG
                  </div>
                  <span className="text-sm">Médias</span>
                </Button>
              </Link>
              <Link href="/categories">
                <Button variant="outline" className="w-full h-20 flex flex-col gap-2 hover:bg-slate-50">
                  <div className="h-6 w-6 bg-gradient-to-r from-purple-500 to-pink-500 rounded flex items-center justify-center text-white text-xs font-bold">
                    CAT
                  </div>
                  <span className="text-sm">Catégories</span>
                </Button>
              </Link>
              <Link href="/settings">
                <Button variant="outline" className="w-full h-20 flex flex-col gap-2 hover:bg-slate-50">
                  <div className="h-6 w-6 bg-gradient-to-r from-orange-500 to-red-500 rounded flex items-center justify-center text-white text-xs font-bold">
                    SET
                  </div>
                  <span className="text-sm">Paramètres</span>
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}