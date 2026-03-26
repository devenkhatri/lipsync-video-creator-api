'use client'
import { useEffect, useState } from 'react'
import { Progress } from '@/components/ui/progress'
import { AlertTriangle, Loader2, CheckCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

interface JobPollerProps {
  jobId: string
  onComplete: (outputUrl: string) => void
  onError: (msg: string) => void
}

export function JobPoller({ jobId, onComplete, onError }: JobPollerProps) {
  const [progress, setProgress] = useState(10)
  const [stage, setStage] = useState('Submitting job...')
  const [status, setStatus] = useState<'processing' | 'done' | 'failed'>('processing')

  useEffect(() => {
    let stopped = false

    const poll = async () => {
      while (!stopped) {
        await new Promise((r) => setTimeout(r, 3000))
        if (stopped) break

        try {
          const res = await fetch(`/api/lipsync/${jobId}`)
          if (!res.ok) continue
          const job = await res.json()

          if (job.status === 'done') {
            setProgress(100)
            setStage('Done!')
            setStatus('done')
            onComplete(job.output_url)
            stopped = true
          } else if (job.status === 'failed') {
            setStatus('failed')
            onError(job.error_message ?? 'Generation failed')
            stopped = true
          } else {
            setProgress(job.progress ?? progress)
            setStage(job.stage ?? 'Processing...')
          }
        } catch {}
      }
    }

    poll()
    return () => {
      stopped = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jobId])

  return (
    <div className="space-y-3 rounded-lg border p-4">
      <div className="flex items-center gap-2">
        {status === 'processing' && <Loader2 className="h-4 w-4 animate-spin text-primary" />}
        {status === 'done' && <CheckCircle className="h-4 w-4 text-green-500" />}
        {status === 'failed' && <AlertTriangle className="h-4 w-4 text-destructive" />}
        <p
          className={cn(
            'text-sm font-medium',
            status === 'done' && 'text-green-600',
            status === 'failed' && 'text-destructive'
          )}
        >
          {stage}
        </p>
      </div>
      <Progress value={progress} className="h-2" />
      <p className="text-xs text-muted-foreground">
        {status === 'processing'
          ? 'This typically takes 30–120 seconds depending on audio length.'
          : status === 'done'
            ? 'Video generated successfully!'
            : 'An error occurred during generation.'}
      </p>
    </div>
  )
}
