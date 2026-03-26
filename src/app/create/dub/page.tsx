'use client'
export const dynamic = 'force-dynamic'
import { useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Mic2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Navbar } from '@/components/navbar'
import { FaceUploader } from '@/components/face-uploader'
import { AudioInput } from '@/components/audio-input'
import { JobPoller } from '@/components/job-poller'
import { VideoPlayer } from '@/components/video-player'
import { toast } from '@/components/ui/use-toast'

export default function DubbingPage() {
  const [videoUrl, setVideoUrl] = useState<string | null>(null)
  const [audioUrl, setAudioUrl] = useState<string | null>(null)

  const [jobId, setJobId] = useState<string | null>(null)
  const [outputUrl, setOutputUrl] = useState<string | null>(null)
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const canGenerate = videoUrl && audioUrl && !generating && !jobId

  const handleGenerate = async () => {
    if (!videoUrl || !audioUrl) return
    setGenerating(true)
    setError(null)

    try {
      const res = await fetch('/api/lipsync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          flow: 'dub',
          face_url: videoUrl,
          audio_url: audioUrl,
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
    toast({ title: 'Dubbing complete!', description: 'Your dubbed video is ready.' })
  }

  const handleError = (msg: string) => {
    setError(msg)
    setGenerating(false)
    toast({ title: 'Dubbing failed', description: msg, variant: 'destructive' })
  }

  const handleReset = () => {
    setJobId(null)
    setOutputUrl(null)
    setVideoUrl(null)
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
            <Mic2 className="h-5 w-5 text-blue-500" />
            <div>
              <h1 className="text-2xl font-bold">Dubbing</h1>
              <p className="text-sm text-muted-foreground">
                Replace lip movements in a source video with new audio
              </p>
            </div>
          </div>
        </div>

        {outputUrl ? (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Dubbed Video Ready!</CardTitle>
                <CardDescription>Download your dubbed video below</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <p className="text-sm font-medium mb-2 text-muted-foreground">Original</p>
                    <VideoPlayer url={videoUrl!} title="original" />
                  </div>
                  <div>
                    <p className="text-sm font-medium mb-2 text-muted-foreground">Dubbed</p>
                    <VideoPlayer url={outputUrl} title="dubbed" />
                  </div>
                </div>
              </CardContent>
            </Card>
            <div className="flex gap-3">
              <Button onClick={handleReset} variant="outline">
                Dub Another Video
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
                  <CardTitle className="text-base">1. Source Video</CardTitle>
                  <CardDescription>
                    Upload the video you want to dub (face must be clearly visible)
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <FaceUploader
                    onUpload={setVideoUrl}
                    accept="video"
                    label="Upload source video"
                  />
                  {videoUrl && (
                    <p className="mt-2 text-xs text-green-600 font-medium">✓ Video uploaded</p>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">2. New Audio</CardTitle>
                  <CardDescription>
                    Upload the replacement audio or record your voice
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <AudioInput
                    onAudioReady={setAudioUrl}
                  />
                  {audioUrl && (
                    <p className="mt-2 text-xs text-green-600 font-medium">✓ Audio ready</p>
                  )}
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              <Card>
                <CardContent className="pt-6">
                  <div className="rounded-lg bg-blue-500/10 border border-blue-500/20 p-4">
                    <h3 className="font-semibold text-sm text-blue-700 dark:text-blue-300 mb-2">
                      How Dubbing Works
                    </h3>
                    <ul className="text-xs text-muted-foreground space-y-1.5">
                      <li>• Upload a video with a talking face</li>
                      <li>• Provide new audio (different language, voice, etc.)</li>
                      <li>• MuseTalk AI replaces lip movements to match new audio</li>
                      <li>• Background and head movements are preserved</li>
                    </ul>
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
                    Dubbing...
                  </>
                ) : (
                  <>
                    <Mic2 className="mr-1 h-4 w-4" />
                    Start Dubbing
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
