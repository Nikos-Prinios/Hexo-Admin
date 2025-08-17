"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { 
  Save, 
  Globe, 
  Mail, 
  Phone, 
  MapPin, 
  Palette,
  Settings,
  Users,
  FileText,
  Image,
  Link,
  Shield,
  Zap,
  Loader2,
  CheckCircle
} from "lucide-react"

interface HexoConfig {
  title?: string
  subtitle?: string
  description?: string
  keywords?: string
  author?: string
  language?: string
  timezone?: string
  url?: string
  root?: string
  permalink?: string
  theme?: string
  deploy?: any
  archive_dir?: string
  category_dir?: string
  code_dir?: string
  i18n_dir?: string
  skip_render?: string[]
  new_post_name?: string
  default_layout?: string
  titlecase?: boolean
  external_link?: boolean
  filename_case?: number
  render_drafts?: boolean
  post_asset_folder?: boolean
  relative_link?: boolean
  future?: boolean
  highlight?: any
  marked?: any
  server?: any
}

export default function SettingsPage() {
  const [config, setConfig] = useState<HexoConfig>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchConfig()
  }, [])

  const fetchConfig = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/config')
      if (!response.ok) {
        throw new Error('Erreur lors de la récupération de la configuration')
      }
      const data = await response.json()
      setConfig(data.config || {})
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur inconnue')
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const response = await fetch('/api/config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ config })
      })

      if (!response.ok) {
        throw new Error('Erreur lors de la sauvegarde de la configuration')
      }

      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la sauvegarde')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Chargement de la configuration...</span>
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
            onClick={fetchConfig} 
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
          <h1 className="text-3xl font-bold text-slate-900">Paramètres</h1>
          <p className="text-slate-600 mt-1">Configurez les paramètres de votre blog Hexo</p>
        </div>
        <div className="flex items-center gap-2">
          {success && (
            <div className="flex items-center gap-1 text-green-600 text-sm">
              <CheckCircle className="h-4 w-4" />
              Sauvegardé
            </div>
          )}
          <Button 
            onClick={handleSave} 
            disabled={saving}
            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
          >
            {saving ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Save className="mr-2 h-4 w-4" />
            )}
            Sauvegarder
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Settings */}
        <div className="lg:col-span-2 space-y-6">
          {/* General Settings */}
          <Card className="border-slate-200">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                <Globe className="h-5 w-5" />
                Général
              </CardTitle>
              <CardDescription className="text-slate-600">
                Informations de base sur votre site
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="title">Titre du site</Label>
                  <Input
                    id="title"
                    value={config.title || ''}
                    onChange={(e) => setConfig({...config, title: e.target.value})}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="subtitle">Sous-titre</Label>
                  <Input
                    id="subtitle"
                    value={config.subtitle || ''}
                    onChange={(e) => setConfig({...config, subtitle: e.target.value})}
                    className="mt-1"
                  />
                </div>
              </div>
              
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={config.description || ''}
                  onChange={(e) => setConfig({...config, description: e.target.value})}
                  className="mt-1"
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="url">URL du site</Label>
                  <Input
                    id="url"
                    value={config.url || ''}
                    onChange={(e) => setConfig({...config, url: e.target.value})}
                    className="mt-1"
                    placeholder="https://monblog.com"
                  />
                </div>
                <div>
                  <Label htmlFor="root">Racine du site</Label>
                  <Input
                    id="root"
                    value={config.root || ''}
                    onChange={(e) => setConfig({...config, root: e.target.value})}
                    className="mt-1"
                    placeholder="/"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="language">Langue</Label>
                  <Select value={config.language || 'fr'} onValueChange={(value) => setConfig({...config, language: value})}>
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="fr">Français</SelectItem>
                      <SelectItem value="en">English</SelectItem>
                      <SelectItem value="es">Español</SelectItem>
                      <SelectItem value="de">Deutsch</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="author">Auteur</Label>
                  <Input
                    id="author"
                    value={config.author || ''}
                    onChange={(e) => setConfig({...config, author: e.target.value})}
                    className="mt-1"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* URL Settings */}
          <Card className="border-slate-200">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                <Link className="h-5 w-5" />
                URLs
              </CardTitle>
              <CardDescription className="text-slate-600">
                Configuration des permaliens et des URLs
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="permalink">Format des permaliens</Label>
                <Input
                  id="permalink"
                  value={config.permalink || ':year/:month/:day/:title/'}
                  onChange={(e) => setConfig({...config, permalink: e.target.value})}
                  className="mt-1"
                  placeholder=":year/:month/:day/:title/"
                />
                <p className="text-xs text-slate-500 mt-1">
                  Variables disponibles: :year, :month, :day, :title, :id, :category
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="archive_dir">Répertoire des archives</Label>
                  <Input
                    id="archive_dir"
                    value={config.archive_dir || 'archives'}
                    onChange={(e) => setConfig({...config, archive_dir: e.target.value})}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="category_dir">Répertoire des catégories</Label>
                  <Input
                    id="category_dir"
                    value={config.category_dir || 'categories'}
                    onChange={(e) => setConfig({...config, category_dir: e.target.value})}
                    className="mt-1"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Writing Settings */}
          <Card className="border-slate-200">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Écriture
              </CardTitle>
              <CardDescription className="text-slate-600">
                Options de rédaction et de formatage
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="new_post_name">Nom des nouveaux articles</Label>
                  <Input
                    id="new_post_name"
                    value={config.new_post_name || ':title.md'}
                    onChange={(e) => setConfig({...config, new_post_name: e.target.value})}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="default_layout">Layout par défaut</Label>
                  <Select value={config.default_layout || 'post'} onValueChange={(value) => setConfig({...config, default_layout: value})}>
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="post">Article</SelectItem>
                      <SelectItem value="page">Page</SelectItem>
                      <SelectItem value="draft">Brouillon</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="titlecase">Titres en majuscules</Label>
                    <p className="text-sm text-slate-500">Transformer les titres en majuscules</p>
                  </div>
                  <Switch
                    id="titlecase"
                    checked={config.titlecase || false}
                    onCheckedChange={(checked) => setConfig({...config, titlecase: checked})}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="external_link">Liens externes</Label>
                    <p className="text-sm text-slate-500">Ouvrir les liens externes dans un nouvel onglet</p>
                  </div>
                  <Switch
                    id="external_link"
                    checked={config.external_link || false}
                    onCheckedChange={(checked) => setConfig({...config, external_link: checked})}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="render_drafts">Afficher les brouillons</Label>
                    <p className="text-sm text-slate-500">Afficher les brouillons sur le site</p>
                  </div>
                  <Switch
                    id="render_drafts"
                    checked={config.render_drafts || false}
                    onCheckedChange={(checked) => setConfig({...config, render_drafts: checked})}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar Settings */}
        <div className="space-y-6">
          {/* Theme Settings */}
          <Card className="border-slate-200">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                <Palette className="h-5 w-5" />
                Thème
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="theme">Thème actif</Label>
                <Input
                  id="theme"
                  value={config.theme || 'landscape'}
                  onChange={(e) => setConfig({...config, theme: e.target.value})}
                  className="mt-1"
                />
                <p className="text-xs text-slate-500 mt-1">
                  Nom du dossier du thème dans le répertoire themes/
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Server Settings */}
          <Card className="border-slate-200">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Serveur
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="port">Port du serveur</Label>
                <Input
                  id="port"
                  type="number"
                  value={config.server?.port || 4000}
                  onChange={(e) => setConfig({
                    ...config, 
                    server: {...(config.server || {}), port: parseInt(e.target.value)}
                  })}
                  className="mt-1"
                />
              </div>
            </CardContent>
          </Card>

          {/* Advanced Settings */}
          <Card className="border-slate-200">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Avancé
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="post_asset_folder">Dossier assets par article</Label>
                  <p className="text-sm text-slate-500">Créer un dossier assets pour chaque article</p>
                </div>
                <Switch
                  id="post_asset_folder"
                  checked={config.post_asset_folder || false}
                  onCheckedChange={(checked) => setConfig({...config, post_asset_folder: checked})}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="relative_link">Liens relatifs</Label>
                  <p className="text-sm text-slate-500">Utiliser des liens relatifs</p>
                </div>
                <Switch
                  id="relative_link"
                  checked={config.relative_link || false}
                  onCheckedChange={(checked) => setConfig({...config, relative_link: checked})}
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}