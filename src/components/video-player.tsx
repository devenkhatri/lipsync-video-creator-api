'use client'
import { useRef, useState } from 'react'
import { Download, Play, Pause, Volume2, VolumeX, Maximize } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface VideoPlayerProps {
  url: string
  title?: string
  className?: string
}

export function VideoPlayer({ url, title, className }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(false)
  const [progress, setProgress] = useState(0)

  const togglePlay = () => {
    if (!videoRef.current) return
    if (playing) {
      videoRef.current.pause()
      setPlaying(false)
    } else {
      videoRef.current.play()
      setPlaying(true)
    }
  }

  const toggleMute = () => {
    if (!videoRef.current) return
    videoRef.current.muted = !muted
    setMuted(!muted)
  }

  const handleTimeUpdate = () => {
    if (!videoRef.current) return
    const { currentTime, duration } = videoRef.current
    if (duration > 0) setProgress((currentTime / duration) * 100)
  }

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!videoRef.current) return
    const rect = e.currentTarget.getBoundingClientRect()
    const ratio = (e.clientX - rect.left) / rect.width
    videoRef.current.currentTime = ratio * videoRef.current.duration
  }

  const handleDownload = async () => {
    const a = document.createElement('a')
    a.href = url
    a.download = title ? `${title}.mp4` : 'lipsync-video.mp4'
    a.target = '_blank'
    a.click()
  }

  const handleFullscreen = () => {
    videoRef.current?.requestFullscreen()
  }

  return (
    <div className={cn('overflow-hidden rounded-lg border bg-black', className)}>
      <div className="relative group">
        <video
          ref={videoRef}
          src={url}
          className="w-full aspect-video object-contain"
          onTimeUpdate={handleTimeUpdate}
          onEnded={() => setPlaying(false)}
          onClick={togglePlay}
        />

        {/* Overlay controls */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/20">
          <button
            onClick={togglePlay}
            className="rounded-full bg-black/60 p-4 text-white hover:bg-black/80 transition-colors"
          >
            {playing ? <Pause className="h-8 w-8" /> : <Play className="h-8 w-8" />}
          </button>
        </div>
      </div>

      {/* Progress bar */}
      <div
        className="h-1 bg-muted cursor-pointer"
        onClick={handleSeek}
      >
        <div
          className="h-full bg-primary transition-all"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Controls bar */}
      <div className="flex items-center justify-between px-3 py-2 bg-background">
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={togglePlay} className="h-8 w-8">
            {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </Button>
          <Button variant="ghost" size="icon" onClick={toggleMute} className="h-8 w-8">
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </Button>
        </div>
        {title && <p className="text-xs text-muted-foreground truncate max-w-[200px]">{title}</p>}
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={handleFullscreen} className="h-8 w-8">
            <Maximize className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" onClick={handleDownload} className="h-8 w-8">
            <Download className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
