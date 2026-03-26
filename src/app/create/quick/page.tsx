'use client'
export const dynamic = 'force-dynamic'
import { useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Zap, Settings2, Captions } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { Navbar } from '@/components/navbar'
import { FaceUploader } from '@/components/face-uploader'
import { AudioInput } from '@/components/audio-input'
import { JobPoller } from '@/components/job-poller'
import { VideoPlayer } from '@/components/video-player'
import { Separator } from '@/components/ui/separator'
import { toast } from '@/components/ui/use-toast'

export default function QuickCreatePage() {
  const [faceUrl, setFaceUrl] = useState<string | null>(null)
  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const [ttsText, setTtsText] = useState('')
  const [ttsVoice, setTtsVoice] = useState('en-US-AriaNeural')
  const [expressionScale, setExpressionScale] = useState(1.0)
  const [addCaptions, setAddCaptions] = useState(false)

  const [jobId, setJobId] = useState<string | null>(null)
  const [outputUrl, setOutputUrl] = useState<string | null>(null)
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const canGenerate = faceUrl && audioUrl && !generating && !jobId

  const handleGenerate = async () => {
    if (!faceUrl || !audioUrl) return
    setGenerating(true)
    setError(null)

    try {
      const res = await fetch('/api/lipsync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          flow: 'quick',
          face_url: faceUrl,
          audio_url: audioUrl,
          tts_text: ttsText || null,
          tts_voice: ttsVoice || null,
          expression_scale: expressionScale,
          add_captions: addCaptions,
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
    toast({ title: 'Video ready!', description: 'Your lip-synced video has been generated.' })
  }

  const handleError = (msg: string) => {
    setError(msg)
    setGenerating(false)
    toast({ title: 'Generation failed', description: msg, variant: 'destructive' })
  }

  const handleReset = () => {
    setJobId(null)
    setOutputUrl(null)
    setFaceUrl(null)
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
            <Zap className="h-5 w-5 text-yellow-500" />
            <div>
              <h1 className="text-2xl font-bold">Quick Create</h1>
              <p className="text-sm text-muted-foreground">Photo + audio → talking-head video</p>
            </div>
          </div>
        </div>

        {outputUrl ? (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Your Video is Ready!</CardTitle>
                <CardDescription>Download or view your lip-synced video below</CardDescription>
              </CardHeader>
              <CardContent>
                <VideoPlayer url={outputUrl} title="quick-create" className="max-w-lg mx-auto" />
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
            {/* Left column: inputs */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">1. Upload Face Photo</CardTitle>
                  <CardDescription>Upload a clear photo showing a face</CardDescription>
                </CardHeader>
                <CardContent>
                  <FaceUploader
                    onUpload={setFaceUrl}
                    accept="image"
                    label="Upload face photo"
                  />
                  {faceUrl && (
                    <p className="mt-2 text-xs text-green-600 font-medium">✓ Photo uploaded</p>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">2. Add Audio</CardTitle>
                  <CardDescription>Upload, record, or type your script</CardDescription>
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

            {/* Right column: settings + generate */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Settings2 className="h-4 w-4" />
                    Settings
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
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
                      Higher values = more exaggerated facial expressions
                    </p>
                  </div>

                  <Separator />

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label className="flex items-center gap-1.5">
                        <Captions className="h-3.5 w-3.5" />
                        Add Captions
                      </Label>
                      <p className="text-xs text-muted-foreground">Auto-generate subtitles</p>
                    </div>
                    <Switch checked={addCaptions} onCheckedChange={setAddCaptions} />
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
                    Generating...
                  </>
                ) : (
                  <>
                    <Zap className="mr-1 h-4 w-4" />
                    Generate Video
                  </>
                )}
              </Button>

              {!faceUrl && (
                <p className="text-xs text-center text-muted-foreground">
                  Upload a face photo to get started
                </p>
              )}
              {faceUrl && !audioUrl && (
                <p className="text-xs text-center text-muted-foreground">
                  Add audio to proceed
                </p>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
