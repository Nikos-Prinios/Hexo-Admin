"use client"

import { useState, useRef, useCallback } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { 
  Upload, 
  Image as ImageIcon, 
  Music, 
  FileImage, 
  Trash2, 
  Download,
  RotateCcw,
  Loader2,
  Copy
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface MediaFile {
  name: string
  type: 'image' | 'audio'
  url: string
  size: number
  path: string
  markdownCommand?: string
}

interface MediaUploaderProps {
  postId: string
  onMediaInsert: (code: string) => void
  hexoRoot: string
}

export function MediaUploader({ postId, onMediaInsert, hexoRoot }: MediaUploaderProps) {
  const [files, setFiles] = useState<MediaFile[]>([])
  const [uploading, setUploading] = useState(false)
  const [converting, setConverting] = useState<string | null>(null)
  const [progress, setProgress] = useState(0)
  const [isDragOver, setIsDragOver] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { toast } = useToast()

  const handleFileSelect = useCallback(async (selectedFiles: FileList) => {
    setUploading(true)
    setProgress(0)
    
    try {
      const formData = new FormData()
      // Only one file at a time for now, as the API expects a single 'file'
      const file = selectedFiles[0]; 
      formData.append('file', file); // Append the single file
      formData.append('hexoRoot', hexoRoot); // Add hexoRoot

      const response = await fetch('/api/media/upload-centralized', { // New endpoint
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        throw new Error('Erreur lors de l\'upload du fichier');
      }

      const data = await response.json(); // Expecting { fileName, filePath, markdownCommand } 
      
      // Update files state to include the new file and its markdownCommand
      setFiles(prev => [...prev, {
        name: data.fileName,
        type: file.type.startsWith('image/') ? 'image' : 'audio', // Determine type based on file.type
        url: data.filePath, // This might not be directly usable as a URL, but for internal tracking
        size: file.size,
        path: data.filePath, // Store the server-side path
        markdownCommand: data.markdownCommand // Store the markdown command
      }]);
      
      toast({
        title: "Succès",
        description: `Fichier ${data.fileName} uploadé avec succès`,
      });
    } catch (error) {
      toast({
        title: "Erreur",
        description: error instanceof Error ? error.message : 'Erreur lors de l\'upload',
        variant: "destructive"
      });
    } finally {
      setUploading(false);
      setProgress(0);
    }
  }, [hexoRoot, toast]);

  

  const handleConvertToJpg = async (fileName: string) => {
    setConverting(fileName) // Assuming 'converting' state can track which file is being converted
    try {
      const response = await fetch('/api/media/convert-to-jpg', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fileName,
          hexoRoot,
        }),
      })

      if (!response.ok) {
        throw new Error('Erreur lors de la conversion en JPG');
      }

      const data = await response.json(); // Expecting { newFileName, markdownCommand }
      
      // Update the files state with the new JPG file info
      setFiles(prev => prev.map(file => 
        file.name === fileName ? { 
          ...file, 
          name: data.newFileName, 
          markdownCommand: data.markdownCommand,
          type: 'image' // Ensure type is image
        } : file
      ));

      toast({
        title: "Succès",
        description: `Image ${fileName} convertie en ${data.newFileName} avec succès`,
      });
    } catch (error) {
      toast({
        title: "Erreur",
        description: error instanceof Error ? error.message : 'Erreur lors de la conversion',
        variant: "destructive"
      });
    } finally {
      setConverting(null);
    }
  };

  const handleDeleteFile = async (fileName: string) => {
    try {
      const response = await fetch('/api/media/delete', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          postId,
          fileName,
        }),
      })

      if (!response.ok) {
        throw new Error('Erreur lors de la suppression')
      }

      setFiles(prev => prev.filter(file => file.name !== fileName))
      
      toast({
        title: "Succès",
        description: "Fichier supprimé avec succès",
      })
    } catch (error) {
      toast({
        title: "Erreur",
        description: error instanceof Error ? error.message : 'Erreur lors de la suppression',
        variant: "destructive"
      })
    }
  }

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragOver(false)
    
    const droppedFiles = e.dataTransfer.files
    if (droppedFiles && droppedFiles.length > 0) {
      handleFileSelect(droppedFiles)
    }
  }, [handleFileSelect])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
  }, [])

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragOver(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragOver(false)
  }, [])

  const getFileIcon = (type: 'image' | 'audio') => {
    return type === 'image' ? <ImageIcon className="h-8 w-8" /> : <Music className="h-8 w-8" />
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  

  const copyToClipboard = (code: string) => {
    navigator.clipboard.writeText(code)
      .then(() => {
        toast({
          title: "Copié !",
          description: "Le code a été copié dans le presse-papier",
        })
      })
      .catch(() => {
        toast({
          title: "Erreur",
          description: "Impossible de copier le code",
          variant: "destructive"
        })
      })
  }

  

  return (
    <Card className="border-slate-200">
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-slate-900 flex items-center gap-2">
          <Upload className="h-5 w-5" />
          Médiathèque de l'article
        </CardTitle>
        <CardDescription className="text-slate-600">
          Glissez-déposez des images ou des fichiers audio. Les images seront redimensionnées à 900px de largeur.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Upload Zone */}
        <div
          className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors cursor-pointer ${
            isDragOver 
              ? "border-blue-500 bg-blue-50" 
              : "border-slate-300 hover:border-slate-400"
          }`}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*,audio/*"
            className="hidden"
            onChange={(e) => e.target.files && handleFileSelect(e.target.files)}
          />
          <Upload className="h-12 w-12 text-slate-400 mx-auto mb-4" />
          <p className="text-lg font-medium text-slate-700 mb-2">
            {isDragOver ? "Relâchez pour déposer les fichiers" : "Glissez-déposez vos fichiers ici"}
          </p>
          <p className="text-sm text-slate-500 mb-4">
            ou cliquez pour sélectionner des fichiers
          </p>
          <div className="flex justify-center gap-2">
            <Badge variant="outline">
              <ImageIcon className="h-3 w-3 mr-1" />
              Images
            </Badge>
            <Badge variant="outline">
              <Music className="h-3 w-3 mr-1" />
              Audio MP3
            </Badge>
          </div>
        </div>

        {/* Progress */}
        {uploading && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span>Upload en cours...</span>
              <span>{progress}%</span>
            </div>
            <Progress value={progress} className="w-full" />
          </div>
        )}

        {/* Files List */}
        {files.length > 0 && (
          <div className="space-y-3">
            <h4 className="font-medium text-slate-900">Fichiers uploadés</h4>
            <div className="grid grid-cols-1 gap-3 max-h-64 overflow-y-auto">
              {files.map((file) => (
                <div key={file.name} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-200">
                  <div className="flex items-center gap-3">
                    <div className="text-blue-600">
                      {getFileIcon(file.type)}
                    </div>
                    <div>
                      <p className="font-medium text-slate-900 text-sm">{file.name}</p>
                      <p className="text-xs text-slate-500">{formatFileSize(file.size)}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {file.markdownCommand && ( // Only show if markdownCommand is available
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => copyToClipboard(file.markdownCommand!)} // Use markdownCommand
                        className="text-xs"
                      >
                        <Copy className="h-3 w-3 mr-1" />
                        Copier
                      </Button>
                    )}
                    
                    {file.markdownCommand && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onMediaInsert(file.markdownCommand!)}
                        className="text-xs"
                      >
                        <FileImage className="h-3 w-3 mr-1" /> {/* Use FileImage for both, or decide based on type */}
                        Insérer
                      </Button>
                    )}
                    
                    {file.type === 'image' && !file.name.toLowerCase().endsWith('.jpg') && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleConvertToJpg(file.name)}
                        disabled={converting === file.name}
                        className="text-xs"
                      >
                        {converting === file.name ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          <RotateCcw className="h-3 w-3 mr-1" />
                        )}
                        JPG
                      </Button>
                    )}
                    
                    {file.type === 'image' && file.name.toLowerCase().endsWith('.png') && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleConvertToJpg(file.name)}
                        disabled={converting === file.name}
                        className="text-xs"
                      >
                        {converting === file.name ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          <RotateCcw className="h-3 w-3 mr-1" />
                        )}
                        JPG
                      </Button>
                    )}
                    
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDeleteFile(file.name)}
                      className="text-xs text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Help Text */}
        <div className="text-xs text-slate-500 space-y-1">
          <p>• Les images sont automatiquement redimensionnées à 900px de largeur</p>
          <p>• Les codes d'insertion sont générés automatiquement</p>
          <p>• Les fichiers sont stockés dans le dossier de l'article</p>
        </div>
      </CardContent>
    </Card>
  )
}