"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import { 
  Palette, 
  Download, 
  Upload, 
  Eye, 
  Settings, 
  Type,
  Layout,
  Image as ImageIcon,
  Save,
  RefreshCw,
  Sparkles
} from "lucide-react"

const themes = [
  {
    id: 1,
    name: "Default",
    description: "Thème par défaut élégant et moderne",
    preview: "/themes/default.jpg",
    author: "Hexo Team",
    version: "1.0.0",
    isActive: true
  },
  {
    id: 2,
    name: "Dark Mode",
    description: "Thème sombre pour les yeux sensibles",
    preview: "/themes/dark.jpg",
    author: "Hexo Team",
    version: "1.0.0",
    isActive: false
  },
  {
    id: 3,
    name: "Minimal",
    description: "Design minimaliste et épuré",
    preview: "/themes/minimal.jpg",
    author: "Hexo Team",
    version: "1.0.0",
    isActive: false
  },
  {
    id: 4,
    name: "Magazine",
    description: "Style magazine avec mise en page dynamique",
    preview: "/themes/magazine.jpg",
    author: "Hexo Team",
    version: "1.0.0",
    isActive: false
  }
]

export default function ThemePage() {
  const [selectedTheme, setSelectedTheme] = useState(themes[0])
  const [customSettings, setCustomSettings] = useState({
    primaryColor: "#3B82F6",
    secondaryColor: "#8B5CF6",
    accentColor: "#10B981",
    backgroundColor: "#FFFFFF",
    textColor: "#1F2937",
    fontFamily: "Inter",
    fontSize: "16px",
    borderRadius: "8px",
    enableAnimations: true,
    enableDarkMode: false,
    customCss: "",
    logo: "",
    favicon: ""
  })

  const handleActivateTheme = (theme: typeof themes[0]) => {
    setSelectedTheme(theme)
    console.log("Activating theme:", theme.name)
  }

  const handleSaveSettings = () => {
    console.log("Saving custom settings:", customSettings)
    alert("Paramètres du thème sauvegardés!")
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Thème</h1>
          <p className="text-slate-600 mt-1">Personnalisez l'apparence de votre blog</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="gap-2">
            <Upload className="h-4 w-4" />
            Importer
          </Button>
          <Button variant="outline" className="gap-2">
            <Download className="h-4 w-4" />
            Exporter
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Theme Selection */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-slate-200">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                <Palette className="h-5 w-5" />
                Thèmes disponibles
              </CardTitle>
              <CardDescription className="text-slate-600">
                Choisissez un thème pour votre blog
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {themes.map((theme) => (
                  <Card 
                    key={theme.id} 
                    className={`border-2 cursor-pointer transition-all ${
                      selectedTheme.id === theme.id 
                        ? 'border-blue-500 shadow-lg' 
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                    onClick={() => handleActivateTheme(theme)}
                  >
                    <CardContent className="p-4">
                      <div className="aspect-video bg-gradient-to-br from-slate-200 to-slate-300 rounded-lg mb-3 flex items-center justify-center">
                        <ImageIcon className="h-12 w-12 text-slate-400" />
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <h3 className="font-semibold text-slate-900">{theme.name}</h3>
                          {theme.isActive && (
                            <Badge className="bg-green-100 text-green-800">
                              Actif
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-slate-600 line-clamp-2">
                          {theme.description}
                        </p>
                        <div className="flex items-center justify-between text-xs text-slate-500">
                          <span>par {theme.author}</span>
                          <span>v{theme.version}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Custom Settings */}
          <Card className="border-slate-200">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Personnalisation avancée
              </CardTitle>
              <CardDescription className="text-slate-600">
                Ajustez les couleurs et les styles
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Colors */}
              <div>
                <h4 className="font-medium text-slate-900 mb-3">Couleurs</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <Label htmlFor="primaryColor">Primaire</Label>
                    <div className="flex items-center gap-2 mt-1">
                      <Input
                        id="primaryColor"
                        type="color"
                        value={customSettings.primaryColor}
                        onChange={(e) => setCustomSettings({...customSettings, primaryColor: e.target.value})}
                        className="w-10 h-10 p-1"
                      />
                      <Input
                        value={customSettings.primaryColor}
                        onChange={(e) => setCustomSettings({...customSettings, primaryColor: e.target.value})}
                        className="flex-1"
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="secondaryColor">Secondaire</Label>
                    <div className="flex items-center gap-2 mt-1">
                      <Input
                        id="secondaryColor"
                        type="color"
                        value={customSettings.secondaryColor}
                        onChange={(e) => setCustomSettings({...customSettings, secondaryColor: e.target.value})}
                        className="w-10 h-10 p-1"
                      />
                      <Input
                        value={customSettings.secondaryColor}
                        onChange={(e) => setCustomSettings({...customSettings, secondaryColor: e.target.value})}
                        className="flex-1"
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="accentColor">Accent</Label>
                    <div className="flex items-center gap-2 mt-1">
                      <Input
                        id="accentColor"
                        type="color"
                        value={customSettings.accentColor}
                        onChange={(e) => setCustomSettings({...customSettings, accentColor: e.target.value})}
                        className="w-10 h-10 p-1"
                      />
                      <Input
                        value={customSettings.accentColor}
                        onChange={(e) => setCustomSettings({...customSettings, accentColor: e.target.value})}
                        className="flex-1"
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="backgroundColor">Arrière-plan</Label>
                    <div className="flex items-center gap-2 mt-1">
                      <Input
                        id="backgroundColor"
                        type="color"
                        value={customSettings.backgroundColor}
                        onChange={(e) => setCustomSettings({...customSettings, backgroundColor: e.target.value})}
                        className="w-10 h-10 p-1"
                      />
                      <Input
                        value={customSettings.backgroundColor}
                        onChange={(e) => setCustomSettings({...customSettings, backgroundColor: e.target.value})}
                        className="flex-1"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Typography */}
              <div>
                <h4 className="font-medium text-slate-900 mb-3 flex items-center gap-2">
                  <Type className="h-4 w-4" />
                  Typographie
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="fontFamily">Police</Label>
                    <Select value={customSettings.fontFamily} onValueChange={(value) => setCustomSettings({...customSettings, fontFamily: value})}>
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Inter">Inter</SelectItem>
                        <SelectItem value="Roboto">Roboto</SelectItem>
                        <SelectItem value="Open Sans">Open Sans</SelectItem>
                        <SelectItem value="Lato">Lato</SelectItem>
                        <SelectItem value="Montserrat">Montserrat</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="fontSize">Taille du texte</Label>
                    <Input
                      id="fontSize"
                      value={customSettings.fontSize}
                      onChange={(e) => setCustomSettings({...customSettings, fontSize: e.target.value})}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="textColor">Couleur du texte</Label>
                    <div className="flex items-center gap-2 mt-1">
                      <Input
                        id="textColor"
                        type="color"
                        value={customSettings.textColor}
                        onChange={(e) => setCustomSettings({...customSettings, textColor: e.target.value})}
                        className="w-10 h-10 p-1"
                      />
                      <Input
                        value={customSettings.textColor}
                        onChange={(e) => setCustomSettings({...customSettings, textColor: e.target.value})}
                        className="flex-1"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Layout */}
              <div>
                <h4 className="font-medium text-slate-900 mb-3 flex items-center gap-2">
                  <Layout className="h-4 w-4" />
                  Mise en page
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="borderRadius">Rayon des bordures</Label>
                    <Input
                      id="borderRadius"
                      value={customSettings.borderRadius}
                      onChange={(e) => setCustomSettings({...customSettings, borderRadius: e.target.value})}
                      className="mt-1"
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="enableAnimations">Animations</Label>
                      <p className="text-sm text-slate-500">Activer les animations</p>
                    </div>
                    <Switch
                      id="enableAnimations"
                      checked={customSettings.enableAnimations}
                      onCheckedChange={(checked) => setCustomSettings({...customSettings, enableAnimations: checked})}
                    />
                  </div>
                </div>
              </div>

              <Separator />

              {/* Custom CSS */}
              <div>
                <h4 className="font-medium text-slate-900 mb-3">CSS personnalisé</h4>
                <Textarea
                  value={customSettings.customCss}
                  onChange={(e) => setCustomSettings({...customSettings, customCss: e.target.value})}
                  placeholder="Entrez votre CSS personnalisé ici..."
                  className="mt-1 font-mono text-sm"
                  rows={6}
                />
              </div>

              <Button onClick={handleSaveSettings} className="w-full">
                <Save className="mr-2 h-4 w-4" />
                Sauvegarder les paramètres
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Current Theme */}
          <Card className="border-slate-200">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                <Eye className="h-5 w-5" />
                Thème actuel
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="aspect-video bg-gradient-to-br from-blue-100 to-purple-100 rounded-lg flex items-center justify-center">
                  <ImageIcon className="h-16 w-16 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900">{selectedTheme.name}</h3>
                  <p className="text-sm text-slate-600">{selectedTheme.description}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <Badge variant="outline">v{selectedTheme.version}</Badge>
                    <Badge className="bg-green-100 text-green-800">Actif</Badge>
                  </div>
                </div>
                <Button className="w-full" variant="outline">
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Réinitialiser
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Quick Settings */}
          <Card className="border-slate-200">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                <Sparkles className="h-5 w-5" />
                Paramètres rapides
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Mode sombre</Label>
                  <p className="text-sm text-slate-500">Activer le mode sombre</p>
                </div>
                <Switch
                  checked={customSettings.enableDarkMode}
                  onCheckedChange={(checked) => setCustomSettings({...customSettings, enableDarkMode: checked})}
                />
              </div>

              <div className="space-y-3">
                <Label>Logo</Label>
                <div className="border-2 border-dashed border-slate-300 rounded-lg p-4 text-center">
                  <div className="text-slate-400">
                    <Upload className="h-8 w-8 mx-auto mb-2" />
                    <p className="text-sm">Télécharger un logo</p>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <Label>Favicon</Label>
                <div className="border-2 border-dashed border-slate-300 rounded-lg p-4 text-center">
                  <div className="text-slate-400">
                    <Upload className="h-8 w-8 mx-auto mb-2" />
                    <p className="text-sm">Télécharger un favicon</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}