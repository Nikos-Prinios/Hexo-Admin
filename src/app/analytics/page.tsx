"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  Eye, 
  Clock, 
  Globe,
  FileText,
  MessageSquare,
  Heart,
  Share2,
  Calendar,
  ArrowUpRight,
  ArrowDownRight
} from "lucide-react"

const statsData = {
  overview: {
    totalViews: 45234,
    totalVisitors: 8934,
    totalPosts: 24,
    totalComments: 1234,
    bounceRate: 32.5,
    avgTimeOnSite: "3m 45s"
  },
  traffic: {
    direct: 35,
    search: 45,
    social: 15,
    referral: 5
  },
  topPosts: [
    {
      title: "Introduction à Next.js 15",
      views: 1234,
      comments: 23,
      likes: 89,
      shares: 12
    },
    {
      title: "Les meilleures pratiques avec TypeScript",
      views: 892,
      comments: 15,
      likes: 67,
      shares: 8
    },
    {
      title: "Créer une API REST avec Express",
      views: 756,
      comments: 12,
      likes: 45,
      shares: 6
    },
    {
      title: "Déploiement continu avec GitHub Actions",
      views: 634,
      comments: 8,
      likes: 34,
      shares: 4
    },
    {
      title: "Optimisation des performances React",
      views: 523,
      comments: 6,
      likes: 28,
      shares: 3
    }
  ],
  monthlyData: [
    { month: "Jan", views: 12000, visitors: 2400 },
    { month: "Fév", views: 15000, visitors: 3000 },
    { month: "Mar", views: 18000, visitors: 3600 },
    { month: "Avr", views: 16000, visitors: 3200 },
    { month: "Mai", views: 20000, visitors: 4000 },
    { month: "Jun", views: 22000, visitors: 4400 }
  ]
}

export default function AnalyticsPage() {
  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Statistiques</h1>
          <p className="text-slate-600 mt-1">Analysez les performances de votre blog</p>
        </div>
        <div className="flex items-center gap-2">
          <Select defaultValue="last-30-days">
            <SelectTrigger className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="last-7-days">Derniers 7 jours</SelectItem>
              <SelectItem value="last-30-days">Derniers 30 jours</SelectItem>
              <SelectItem value="last-90-days">Derniers 90 jours</SelectItem>
              <SelectItem value="last-year">Dernière année</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline">
            Exporter
          </Button>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-slate-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Vues totales</p>
                <p className="text-2xl font-bold text-slate-900">
                  {statsData.overview.totalViews.toLocaleString()}
                </p>
                <div className="flex items-center gap-1 mt-1">
                  <ArrowUpRight className="h-3 w-3 text-green-600" />
                  <span className="text-xs text-green-600">+12.5%</span>
                </div>
              </div>
              <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Eye className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Visiteurs</p>
                <p className="text-2xl font-bold text-slate-900">
                  {statsData.overview.totalVisitors.toLocaleString()}
                </p>
                <div className="flex items-center gap-1 mt-1">
                  <ArrowUpRight className="h-3 w-3 text-green-600" />
                  <span className="text-xs text-green-600">+8.3%</span>
                </div>
              </div>
              <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
                <Users className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Commentaires</p>
                <p className="text-2xl font-bold text-slate-900">
                  {statsData.overview.totalComments.toLocaleString()}
                </p>
                <div className="flex items-center gap-1 mt-1">
                  <ArrowUpRight className="h-3 w-3 text-green-600" />
                  <span className="text-xs text-green-600">+15.2%</span>
                </div>
              </div>
              <div className="h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <MessageSquare className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Taux de rebond</p>
                <p className="text-2xl font-bold text-slate-900">
                  {statsData.overview.bounceRate}%
                </p>
                <div className="flex items-center gap-1 mt-1">
                  <ArrowDownRight className="h-3 w-3 text-green-600" />
                  <span className="text-xs text-green-600">-2.1%</span>
                </div>
              </div>
              <div className="h-12 w-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <BarChart3 className="h-6 w-6 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Traffic Sources */}
        <Card className="border-slate-200">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-slate-900 flex items-center gap-2">
              <Globe className="h-5 w-5" />
              Sources de trafic
            </CardTitle>
            <CardDescription className="text-slate-600">
              D'où viennent vos visiteurs
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                  <span className="text-sm font-medium">Recherche</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-slate-600">{statsData.traffic.search}%</span>
                  <Badge variant="secondary" className="text-xs">
                    {Math.round(statsData.traffic.search * statsData.overview.totalVisitors / 100)} visiteurs
                  </Badge>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span className="text-sm font-medium">Direct</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-slate-600">{statsData.traffic.direct}%</span>
                  <Badge variant="secondary" className="text-xs">
                    {Math.round(statsData.traffic.direct * statsData.overview.totalVisitors / 100)} visiteurs
                  </Badge>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                  <span className="text-sm font-medium">Social</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-slate-600">{statsData.traffic.social}%</span>
                  <Badge variant="secondary" className="text-xs">
                    {Math.round(statsData.traffic.social * statsData.overview.totalVisitors / 100)} visiteurs
                  </Badge>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                  <span className="text-sm font-medium">Référence</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-slate-600">{statsData.traffic.referral}%</span>
                  <Badge variant="secondary" className="text-xs">
                    {Math.round(statsData.traffic.referral * statsData.overview.totalVisitors / 100)} visiteurs
                  </Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Top Posts */}
        <Card className="border-slate-200 lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-slate-900 flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Articles les plus populaires
            </CardTitle>
            <CardDescription className="text-slate-600">
              Vos articles les plus consultés et engagés
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {statsData.topPosts.map((post, index) => (
                <div key={index} className="flex items-center justify-between p-3 rounded-lg border border-slate-100 hover:bg-slate-50">
                  <div className="flex-1">
                    <h3 className="font-medium text-slate-900 text-sm">{post.title}</h3>
                    <div className="flex items-center gap-4 mt-1">
                      <div className="flex items-center gap-1 text-xs text-slate-500">
                        <Eye className="h-3 w-3" />
                        <span>{post.views.toLocaleString()}</span>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-slate-500">
                        <MessageSquare className="h-3 w-3" />
                        <span>{post.comments}</span>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-slate-500">
                        <Heart className="h-3 w-3" />
                        <span>{post.likes}</span>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-slate-500">
                        <Share2 className="h-3 w-3" />
                        <span>{post.shares}</span>
                      </div>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    #{index + 1}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Additional Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-slate-200">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-slate-900 flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Engagement
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-4 bg-slate-50 rounded-lg">
                <p className="text-2xl font-bold text-slate-900">{statsData.overview.avgTimeOnSite}</p>
                <p className="text-sm text-slate-600">Temps moyen</p>
              </div>
              <div className="text-center p-4 bg-slate-50 rounded-lg">
                <p className="text-2xl font-bold text-slate-900">2.4</p>
                <p className="text-sm text-slate-600">Pages/session</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-4 bg-slate-50 rounded-lg">
                <p className="text-2xl font-bold text-slate-900">68%</p>
                <p className="text-sm text-slate-600">Taux de retour</p>
              </div>
              <div className="text-center p-4 bg-slate-50 rounded-lg">
                <p className="text-2xl font-bold text-slate-900">45s</p>
                <p className="text-sm text-slate-600">Durée moyenne</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-slate-900 flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Performance
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">Vitesse de chargement</span>
                <div className="flex items-center gap-1">
                  <span className="text-sm font-medium text-green-600">1.2s</span>
                  <ArrowDownRight className="h-3 w-3 text-green-600" />
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">Score SEO</span>
                <div className="flex items-center gap-1">
                  <span className="text-sm font-medium text-green-600">92/100</span>
                  <ArrowUpRight className="h-3 w-3 text-green-600" />
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">Score accessibilité</span>
                <div className="flex items-center gap-1">
                  <span className="text-sm font-medium text-green-600">88/100</span>
                  <ArrowUpRight className="h-3 w-3 text-green-600" />
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">Score performance</span>
                <div className="flex items-center gap-1">
                  <span className="text-sm font-medium text-orange-600">76/100</span>
                  <ArrowDownRight className="h-3 w-3 text-red-600" />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}