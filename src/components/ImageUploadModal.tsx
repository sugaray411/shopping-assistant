import React, { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { Upload, X, Image as ImageIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

interface ImageUploadModalProps {
  isOpen: boolean
  onClose: () => void
  onImageUpload: (file: File) => void
}

export function ImageUploadModal({ isOpen, onClose, onImageUpload }: ImageUploadModalProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0]
    if (file) {
      setSelectedFile(file)
      const url = URL.createObjectURL(file)
      setPreviewUrl(url)
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.webp']
    },
    multiple: false,
    maxSize: 5 * 1024 * 1024 // 5MB
  })

  const handleUpload = () => {
    if (selectedFile) {
      onImageUpload(selectedFile)
      handleClose()
    }
  }

  const handleClose = () => {
    setSelectedFile(null)
    setPreviewUrl(null)
    onClose()
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <Card className="w-full max-w-lg mx-4">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-text-primary">
              Search by Image
            </h2>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleClose}
              className="h-8 w-8"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          {!previewUrl ? (
            <div
              {...getRootProps()}
              className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                isDragActive
                  ? 'border-accent bg-accent/5'
                  : 'border-border hover:border-accent hover:bg-accent/5'
              }`}
            >
              <input {...getInputProps()} />
              <Upload className="h-12 w-12 text-text-secondary mx-auto mb-4" />
              <p className="text-text-primary font-medium mb-2">
                {isDragActive
                  ? 'Drop the image here'
                  : 'Drag & drop an image here, or click to select'
                }
              </p>
              <p className="text-sm text-text-secondary mb-4">
                Supports JPEG, PNG, WebP up to 5MB
              </p>
              <Button variant="outline">
                Choose Image
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="relative aspect-square rounded-lg overflow-hidden bg-gray-100">
                <img
                  src={previewUrl}
                  alt="Preview"
                  className="w-full h-full object-cover"
                />
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => {
                    setPreviewUrl(null)
                    setSelectedFile(null)
                  }}
                  className="absolute top-2 right-2 h-8 w-8 bg-white/80 hover:bg-white"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
              
              <div className="flex items-center space-x-2 text-sm text-text-secondary">
                <ImageIcon className="h-4 w-4" />
                <span>{selectedFile?.name}</span>
                <span>({(selectedFile?.size || 0 / 1024 / 1024).toFixed(1)} MB)</span>
              </div>
            </div>
          )}

          <div className="flex justify-end space-x-3 mt-6">
            <Button variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            <Button 
              onClick={handleUpload} 
              disabled={!selectedFile}
              className="bg-accent hover:bg-accent-hover"
            >
              Search Products
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}