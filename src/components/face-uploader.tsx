'use client'
import { useCallback, useRef, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import Image from 'next/image'
import { Upload, AlertTriangle, CheckCircle, X, ImageIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

interface FaceUploaderProps {
  onUpload: (url: string) => void
  accept?: 'image' | 'video' | 'both'
  label?: string
  previewUrl?: string
}

export function FaceUploader({
  onUpload,
  accept = 'image',
  label = 'Upload face photo',
  previewUrl: externalPreview,
}: FaceUploaderProps) {
  const [uploading, setUploading] = useState(false)
  const [preview, setPreview] = useState<string | null>(externalPreview ?? null)
  const [faceDetected, setFaceDetected] = useState<boolean | null>(null)
  const [error, setError] = useState<string | null>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const checkFace = useCallback(async (file: File, objectUrl: string) => {
    // Try browser's FaceDetector API (Chrome only)
    if ('FaceDetector' in window) {
      try {
        // @ts-ignore – FaceDetector is not in TS lib yet
        const detector = new window.FaceDetector()
        const img = new window.Image()
        img.src = objectUrl
        await new Promise((r) => (img.onload = r))
        const faces = await detector.detect(img)
        setFaceDetected(faces.length > 0)
        return
      } catch {}
    }
    // Fallback: accept without detection
    setFaceDetected(null)
  }, [])

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      const file = acceptedFiles[0]
      if (!file) return

      setError(null)
      setFaceDetected(null)

      const objectUrl = URL.createObjectURL(file)
      setPreview(objectUrl)

      // Client-side face check (best-effort)
      if (accept !== 'video' && file.type.startsWith('image/')) {
        await checkFace(file, objectUrl)
      }

      // Upload to server
      setUploading(true)
      try {
        const formData = new FormData()
        formData.append('file', file)
        formData.append('type', accept === 'video' ? 'video' : 'face')

        const res = await fetch('/api/upload', { method: 'POST', body: formData })
        if (!res.ok) throw new Error('Upload failed')
        const data = await res.json()
        onUpload(data.url)
      } catch (err: any) {
        setError(err.message ?? 'Upload failed')
        setPreview(null)
      } finally {
        setUploading(false)
      }
    },
    [accept, checkFace, onUpload]
  )

  const acceptMime: Record<string, string[]> =
    accept === 'video'
      ? { 'video/*': ['.mp4', '.mov', '.webm'] }
      : accept === 'both'
        ? { 'image/*': ['.jpg', '.jpeg', '.png', '.webp'], 'video/*': ['.mp4', '.mov', '.webm'] }
        : { 'image/*': ['.jpg', '.jpeg', '.png', '.webp'] }

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: acceptMime,
    maxFiles: 1,
    disabled: uploading,
  })

  const clearPreview = (e: React.MouseEvent) => {
    e.stopPropagation()
    setPreview(null)
    setFaceDetected(null)
    setError(null)
  }

  return (
    <div className="space-y-2">
      <div
        {...getRootProps()}
        className={cn(
          'relative cursor-pointer rounded-lg border-2 border-dashed transition-colors',
          isDragActive ? 'border-primary bg-primary/5' : 'border-muted-foreground/25 hover:border-primary/50',
          uploading && 'pointer-events-none opacity-60',
          preview ? 'border-solid' : ''
        )}
      >
        <input {...getInputProps()} />

        {preview ? (
          <div className="relative aspect-square w-full overflow-hidden rounded-lg">
            {accept === 'video' ? (
              <video src={preview} className="h-full w-full object-cover" muted controls={false} />
            ) : (
              <Image src={preview} alt="Preview" fill className="object-cover" unoptimized />
            )}
            <button
              onClick={clearPreview}
              className="absolute right-2 top-2 rounded-full bg-black/60 p-1 text-white hover:bg-black/80"
            >
              <X className="h-4 w-4" />
            </button>
            {faceDetected === true && (
              <div className="absolute bottom-2 left-2 flex items-center gap-1 rounded-full bg-green-500/90 px-2 py-1 text-xs text-white">
                <CheckCircle className="h-3 w-3" />
                Face detected
              </div>
            )}
            {faceDetected === false && (
              <div className="absolute bottom-2 left-2 flex items-center gap-1 rounded-full bg-yellow-500/90 px-2 py-1 text-xs text-white">
                <AlertTriangle className="h-3 w-3" />
                No face detected
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center gap-3 p-8 text-center">
            {uploading ? (
              <>
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                <p className="text-sm text-muted-foreground">Uploading...</p>
              </>
            ) : (
              <>
                {accept === 'video' ? (
                  <Upload className="h-10 w-10 text-muted-foreground" />
                ) : (
                  <ImageIcon className="h-10 w-10 text-muted-foreground" />
                )}
                <div>
                  <p className="text-sm font-medium">{label}</p>
                  <p className="text-xs text-muted-foreground">
                    {isDragActive ? 'Drop it here' : 'Drag & drop or click to browse'}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {accept === 'video'
                      ? 'MP4, MOV, WebM'
                      : accept === 'both'
                        ? 'Images or videos'
                        : 'JPG, PNG, WebP'}
                  </p>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {error && (
        <p className="flex items-center gap-1 text-xs text-destructive">
          <AlertTriangle className="h-3 w-3" />
          {error}
        </p>
      )}
    </div>
  )
}
