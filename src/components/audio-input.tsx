'use client'
import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { Music, Mic, Type, Play, Pause, Upload } from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { VoicePicker } from '@/components/voice-picker'
import { AudioRecorder } from '@/components/audio-recorder'
import { cn } from '@/lib/utils'

interface AudioInputProps {
  onAudioReady: (url: string) => void
  onTextChange?: (text: string) => void
  onVoiceChange?: (voiceId: string) => void
}

export function AudioInput({ onAudioReady, onTextChange, onVoiceChange }: AudioInputProps) {
  const [uploading, setUploading] = useState(false)
  const [uploadedFile, setUploadedFile] = useState<string | null>(null)
  const [ttsText, setTtsText] = useState('')
  const [voice, setVoice] = useState('en-US-AriaNeural')
  const [ttsPreviewUrl, setTtsPreviewUrl] = useState<string | null>(null)
  const [ttsLoading, setTtsLoading] = useState(false)
  const [playingPreview, setPlayingPreview] = useState(false)
  const [previewAudio, setPreviewAudio] = useState<HTMLAudioElement | null>(null)
  const [ttsConfirmed, setTtsConfirmed] = useState(false)

  const handleVoiceChange = (v: string) => {
    setVoice(v)
    onVoiceChange?.(v)
  }

  const handleTextChange = (t: string) => {
    setTtsText(t)
    onTextChange?.(t)
    setTtsConfirmed(false)
    setTtsPreviewUrl(null)
  }

  const generateTTSPreview = async () => {
    if (!ttsText.trim()) return
    setTtsLoading(true)
    try {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: ttsText, voice }),
      })
      if (!res.ok) throw new Error('TTS failed')
      const data = await res.json()
      setTtsPreviewUrl(data.url)
    } catch (err) {
      console.error(err)
    } finally {
      setTtsLoading(false)
    }
  }

  const togglePreview = () => {
    if (!ttsPreviewUrl) return
    if (playingPreview && previewAudio) {
      previewAudio.pause()
      setPlayingPreview(false)
    } else {
      const audio = new Audio(ttsPreviewUrl)
      audio.onended = () => setPlayingPreview(false)
      audio.play()
      setPreviewAudio(audio)
      setPlayingPreview(true)
    }
  }

  const confirmTTS = () => {
    if (!ttsPreviewUrl) return
    setTtsConfirmed(true)
    onAudioReady(ttsPreviewUrl)
  }

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      const file = acceptedFiles[0]
      if (!file) return
      setUploading(true)
      try {
        const formData = new FormData()
        formData.append('file', file)
        formData.append('type', 'audio')
        const res = await fetch('/api/upload', { method: 'POST', body: formData })
        if (!res.ok) throw new Error('Upload failed')
        const data = await res.json()
        setUploadedFile(file.name)
        onAudioReady(data.url)
      } catch (err) {
        console.error(err)
      } finally {
        setUploading(false)
      }
    },
    [onAudioReady]
  )

  const handleRecordingReady = useCallback(
    async (blob: Blob) => {
      setUploading(true)
      try {
        const formData = new FormData()
        formData.append('file', blob, 'recording.webm')
        formData.append('type', 'audio')
        const res = await fetch('/api/upload', { method: 'POST', body: formData })
        if (!res.ok) throw new Error('Upload failed')
        const data = await res.json()
        onAudioReady(data.url)
      } catch (err) {
        console.error(err)
      } finally {
        setUploading(false)
      }
    },
    [onAudioReady]
  )

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'audio/*': ['.mp3', '.wav', '.m4a', '.ogg', '.webm', '.flac'] },
    maxFiles: 1,
    disabled: uploading,
  })

  return (
    <Tabs defaultValue="upload" className="w-full">
      <TabsList className="w-full">
        <TabsTrigger value="upload" className="flex-1">
          <Upload className="mr-1 h-3.5 w-3.5" />
          Upload
        </TabsTrigger>
        <TabsTrigger value="record" className="flex-1">
          <Mic className="mr-1 h-3.5 w-3.5" />
          Record
        </TabsTrigger>
        <TabsTrigger value="tts" className="flex-1">
          <Type className="mr-1 h-3.5 w-3.5" />
          Type Text
        </TabsTrigger>
      </TabsList>

      <TabsContent value="upload" className="mt-3">
        <div
          {...getRootProps()}
          className={cn(
            'cursor-pointer rounded-lg border-2 border-dashed p-8 text-center transition-colors',
            isDragActive
              ? 'border-primary bg-primary/5'
              : 'border-muted-foreground/25 hover:border-primary/50',
            uploading && 'pointer-events-none opacity-60'
          )}
        >
          <input {...getInputProps()} />
          <Music className="mx-auto mb-3 h-8 w-8 text-muted-foreground" />
          {uploading ? (
            <p className="text-sm">Uploading...</p>
          ) : uploadedFile ? (
            <p className="text-sm font-medium text-green-600">{uploadedFile} uploaded</p>
          ) : (
            <>
              <p className="text-sm font-medium">
                {isDragActive ? 'Drop audio here' : 'Upload audio file'}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">MP3, WAV, M4A, OGG, WebM</p>
            </>
          )}
        </div>
      </TabsContent>

      <TabsContent value="record" className="mt-3">
        <AudioRecorder onAudioReady={(blob) => handleRecordingReady(blob)} />
        {uploading && (
          <p className="mt-2 text-center text-sm text-muted-foreground">Uploading recording...</p>
        )}
      </TabsContent>

      <TabsContent value="tts" className="mt-3 space-y-4">
        <div className="space-y-2">
          <Label>Voice</Label>
          <VoicePicker value={voice} onChange={handleVoiceChange} />
        </div>
        <div className="space-y-2">
          <Label>Script</Label>
          <Textarea
            placeholder="Type what you want the avatar to say..."
            value={ttsText}
            onChange={(e) => handleTextChange(e.target.value)}
            rows={4}
          />
          <p className="text-xs text-muted-foreground">{ttsText.length} characters</p>
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={generateTTSPreview}
            disabled={!ttsText.trim() || ttsLoading}
            className="flex-1"
          >
            {ttsLoading ? (
              <>
                <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                Generating...
              </>
            ) : (
              <>
                <Play className="mr-1 h-4 w-4" />
                Preview
              </>
            )}
          </Button>
          {ttsPreviewUrl && (
            <>
              <Button variant="ghost" size="icon" onClick={togglePreview}>
                {playingPreview ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              </Button>
              <Button
                onClick={confirmTTS}
                disabled={ttsConfirmed}
                className={cn(ttsConfirmed && 'bg-green-600 hover:bg-green-600')}
              >
                {ttsConfirmed ? 'Confirmed' : 'Use This Audio'}
              </Button>
            </>
          )}
        </div>
      </TabsContent>
    </Tabs>
  )
}
