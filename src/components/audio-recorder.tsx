'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Mic, Square, Play, Pause, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface AudioRecorderProps {
  onAudioReady: (blob: Blob, url: string) => void
}

export function AudioRecorder({ onAudioReady }: AudioRecorderProps) {
  const [recording, setRecording] = useState(false)
  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const [playing, setPlaying] = useState(false)
  const [duration, setDuration] = useState(0)
  const [level, setLevel] = useState(0)

  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const animFrameRef = useRef<number>(0)
  const timerRef = useRef<ReturnType<typeof setInterval>>(undefined)

  const stopMonitoring = useCallback(() => {
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current)
    setLevel(0)
  }, [])

  const monitorLevel = useCallback((analyser: AnalyserNode) => {
    const data = new Uint8Array(analyser.fftSize)
    const tick = () => {
      analyser.getByteTimeDomainData(data)
      let sum = 0
      for (let i = 0; i < data.length; i++) {
        const v = (data[i] - 128) / 128
        sum += v * v
      }
      setLevel(Math.sqrt(sum / data.length))
      animFrameRef.current = requestAnimationFrame(tick)
    }
    tick()
  }, [])

  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const audioCtx = new AudioContext()
      const source = audioCtx.createMediaStreamSource(stream)
      const analyser = audioCtx.createAnalyser()
      source.connect(analyser)
      analyserRef.current = analyser

      const mr = new MediaRecorder(stream, { mimeType: 'audio/webm' })
      chunksRef.current = []
      mr.ondataavailable = (e) => chunksRef.current.push(e.data)
      mr.onstop = () => {
        stream.getTracks().forEach((t) => t.stop())
        audioCtx.close()
        stopMonitoring()
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' })
        const url = URL.createObjectURL(blob)
        setAudioUrl(url)
        onAudioReady(blob, url)
      }

      mr.start()
      mediaRecorderRef.current = mr
      setRecording(true)
      setDuration(0)
      monitorLevel(analyser)

      timerRef.current = setInterval(() => setDuration((d) => d + 1), 1000)
    } catch (err) {
      console.error('Microphone error:', err)
    }
  }, [monitorLevel, onAudioReady, stopMonitoring])

  const stopRecording = useCallback(() => {
    mediaRecorderRef.current?.stop()
    clearInterval(timerRef.current)
    setRecording(false)
  }, [])

  const togglePlay = useCallback(() => {
    if (!audioRef.current) return
    if (playing) {
      audioRef.current.pause()
      setPlaying(false)
    } else {
      audioRef.current.play()
      setPlaying(true)
    }
  }, [playing])

  const clearRecording = useCallback(() => {
    setAudioUrl(null)
    setPlaying(false)
    setDuration(0)
  }, [])

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`

  // Pre-computed multipliers for the 20 bars (stable per-render)
  const barMultipliers = [
    0.7, 0.9, 1.1, 0.8, 1.3, 0.6, 1.0, 1.2, 0.75, 0.95,
    1.15, 0.85, 1.25, 0.65, 1.05, 0.9, 1.1, 0.8, 0.7, 1.0,
  ]

  return (
    <div className="space-y-4">
      {!audioUrl && (
        <div className="flex flex-col items-center gap-4 rounded-lg border p-6">
          {/* Level visualizer */}
          <div className="flex items-center gap-1 h-12">
            {Array.from({ length: 20 }).map((_, i) => (
              <div
                key={i}
                className={cn(
                  'w-1 rounded-full transition-all duration-75',
                  recording ? 'bg-red-500' : 'bg-muted'
                )}
                style={{
                  height: recording
                    ? `${Math.max(4, Math.min(48, level * 200 * barMultipliers[i]))}px`
                    : '4px',
                }}
              />
            ))}
          </div>

          {recording && (
            <p className="text-sm text-red-500 font-medium animate-pulse">
              Recording {formatTime(duration)}
            </p>
          )}

          {recording ? (
            <Button variant="destructive" onClick={stopRecording} size="lg">
              <Square className="h-4 w-4" />
              Stop Recording
            </Button>
          ) : (
            <Button onClick={startRecording} size="lg">
              <Mic className="h-4 w-4" />
              Start Recording
            </Button>
          )}
        </div>
      )}

      {audioUrl && (
        <div className="flex items-center gap-3 rounded-lg border p-4">
          <Button variant="outline" size="icon" onClick={togglePlay}>
            {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </Button>
          <div className="flex-1">
            <p className="text-sm font-medium">Recording ready</p>
            <p className="text-xs text-muted-foreground">{formatTime(duration)}</p>
          </div>
          <Button variant="ghost" size="icon" onClick={clearRecording}>
            <Trash2 className="h-4 w-4" />
          </Button>
          <audio
            ref={audioRef}
            src={audioUrl}
            onEnded={() => setPlaying(false)}
            className="hidden"
          />
        </div>
      )}
    </div>
  )
}
