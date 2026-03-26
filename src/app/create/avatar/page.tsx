'use client'
export const dynamic = 'force-dynamic'
import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowLeft, User, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Navbar } from '@/components/navbar'
import { AudioInput } from '@/components/audio-input'
import { JobPoller } from '@/components/job-poller'
import { VideoPlayer } from '@/components/video-player'
import { Slider } from '@/components/ui/slider'
import { cn } from '@/lib/utils'
import { toast } from '@/components/ui/use-toast'
import type { Avatar } from '@/types'

const PRESET_AVATARS: Avatar[] = [
  {
    id: 'avatar1',
    name: 'Alex',
    imagePath: '/avatars/avatar1.jpg',
    description: 'Professional male, suit',
  },
  {
    id: 'avatar2',
    name: 'Sara',
    imagePath: '/avatars/avatar2.jpg',
    description: 'Casual female, modern',
  },
  {
    id: 'avatar3',
    name: 'Dr. Chen',
    imagePath: '/avatars/avatar3.jpg',
    description: 'Professional female, lab',
  },
  {
    id: 'avatar4',
    name: 'Marcus',
    imagePath: '/avatars/avatar4.jpg',
    description: 'Young male, creative',
  },
]

export default function AvatarPage() {
  const [selectedAvatar, setSelectedAvatar] = useState<Avatar | null>(null)
  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const [ttsText, setTtsText] = useState('')
  const [ttsVoice, setTtsVoice] = useState('en-US-AriaNeural')
  const [expressionScale, setExpressionScale] = useState(1.0)

  const [jobId, setJobId] = useState<string | null>(null)
  const [outputUrl, setOutputUrl] = useState<string | null>(null)
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const canGenerate = selectedAvatar && audioUrl && !generating && !jobId

  const handleGenerate = async () => {
    if (!selectedAvatar || !audioUrl) return
    setGenerating(true)
    setError(null)

    // For avatar flow, the face_url is the absolute URL to the public avatar image
    const faceUrl = `${window.location.origin}${selectedAvatar.imagePath}`

    try {
      const res = await fetch('/api/lipsync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          flow: 'avatar',
          face_url: faceUrl,
          audio_url: audioUrl,
          tts_text: ttsText || null,
          tts_voice: ttsVoice || null,
          expression_scale: expressionScale,
        }),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error ?? 'Generation failed')
      }

      const data = await res.json()
      setJobId(data.job_id)
    } catch (err: any) {
      setError(err.message)
      setGenerating(false)
      toast({ title: 'Error', description: err.message, variant: 'destructive' })
    }
  }

  const handleComplete = (url: string) => {
    setOutputUrl(url)
    setGenerating(false)
    toast({ title: 'Avatar video ready!', description: 'Your avatar video has been generated.' })
  }

  const handleError = (msg: string) => {
    setError(msg)
    setGenerating(false)
    toast({ title: 'Generation failed', description: msg, variant: 'destructive' })
  }

  const handleReset = () => {
    setJobId(null)
    setOutputUrl(null)
    setAudioUrl(null)
    setError(null)
    setGenerating(false)
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 py-8">
        <div className="flex items-center gap-3 mb-8">
          <Link href="/">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div className="flex items-center gap-2">
            <User className="h-5 w-5 text-purple-500" />
            <div>
              <h1 className="text-2xl font-bold">Avatar</h1>
              <p className="text-sm text-muted-foreground">
                Pick a preset avatar and write a script
              </p>
            </div>
          </div>
        </div>

        {outputUrl ? (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Avatar Video Ready!</CardTitle>
                <CardDescription>Your avatar has come to life</CardDescription>
              </CardHeader>
              <CardContent>
                <VideoPlayer url={outputUrl} title="avatar-video" className="max-w-lg mx-auto" />
              </CardContent>
            </Card>
            <div className="flex gap-3">
              <Button onClick={handleReset} variant="outline">
                Create Another
              </Button>
              <Link href="/library">
                <Button variant="ghost">View Library</Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">1. Choose Avatar</CardTitle>
                  <CardDescription>Select one of the preset avatars</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-3">
                    {PRESET_AVATARS.map((avatar) => (
                      <button
                        key={avatar.id}
                        onClick={() => setSelectedAvatar(avatar)}
                        className={cn(
                          'relative rounded-lg border-2 overflow-hidden transition-all text-left',
                          selectedAvatar?.id === avatar.id
                            ? 'border-primary ring-2 ring-primary/20'
                            : 'border-muted hover:border-primary/50'
                        )}
                      >
                        <div className="aspect-square relative bg-muted">
                          <Image
                            src={avatar.imagePath}
                            alt={avatar.name}
                            fill
                            className="object-cover"
                            unoptimized
                            onError={(e) => {
                              // Show placeholder if avatar image doesn't exist
                              ;(e.target as HTMLImageElement).style.display = 'none'
                            }}
                          />
                          {/* Fallback placeholder */}
                          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-primary/20 to-primary/5">
                            <User className="h-12 w-12 text-primary/40" />
                          </div>
                        </div>
                        <div className="p-2">
                          <p className="text-xs font-semibold">{avatar.name}</p>
                          <p className="text-xs text-muted-foreground">{avatar.description}</p>
                        </div>
                        {selectedAvatar?.id === avatar.id && (
                          <div className="absolute top-1.5 right-1.5 rounded-full bg-primary p-0.5">
                            <Check className="h-3 w-3 text-white" />
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                  {selectedAvatar && (
                    <p className="mt-2 text-xs text-green-600 font-medium">
                      ✓ {selectedAvatar.name} selected
                    </p>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">2. Write Script</CardTitle>
                  <CardDescription>Add audio for your avatar to speak</CardDescription>
                </CardHeader>
                <CardContent>
                  <AudioInput
                    onAudioReady={setAudioUrl}
                    onTextChange={setTtsText}
                    onVoiceChange={setTtsVoice}
                  />
                  {audioUrl && (
                    <p className="mt-2 text-xs text-green-600 font-medium">✓ Audio ready</p>
                  )}
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Expression Settings</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label>Expression Scale</Label>
                      <span className="text-sm text-muted-foreground font-mono">
                        {expressionScale.toFixed(1)}
                      </span>
                    </div>
                    <Slider
                      min={0}
                      max={3}
                      step={0.1}
                      value={[expressionScale]}
                      onValueChange={([v]) => setExpressionScale(v)}
                    />
                    <p className="text-xs text-muted-foreground">
                      Controls how expressive the avatar&apos;s face will be
                    </p>
                  </div>
                </CardContent>
              </Card>

              {jobId && !outputUrl && (
                <JobPoller jobId={jobId} onComplete={handleComplete} onError={handleError} />
              )}

              {error && !jobId && (
                <Card className="border-destructive/50">
                  <CardContent className="pt-6">
                    <p className="text-sm text-destructive">{error}</p>
                  </CardContent>
                </Card>
              )}

              <Button
                size="lg"
                className="w-full"
                onClick={handleGenerate}
                disabled={!canGenerate}
              >
                {generating ? (
                  <>
                    <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                    Generating Avatar...
                  </>
                ) : (
                  <>
                    <User className="mr-1 h-4 w-4" />
                    Generate Avatar Video
                  </>
                )}
              </Button>

              {!selectedAvatar && (
                <p className="text-xs text-center text-muted-foreground">
                  Select an avatar to get started
                </p>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
