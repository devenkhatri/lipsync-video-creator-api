'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Play, Clock, CheckCircle, XCircle, Loader2, Video } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { cn, formatDate, getFlowLabel } from '@/lib/utils'
import type { Job } from '@/types'

export function LibraryGrid() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/jobs')
      .then((r) => r.json())
      .then((data) => {
        setJobs(data.jobs ?? [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="space-y-2">
            <Skeleton className="aspect-video w-full rounded-lg" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        ))}
      </div>
    )
  }

  if (jobs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-16 text-center">
        <Video className="h-12 w-12 text-muted-foreground" />
        <div>
          <p className="text-lg font-medium">No videos yet</p>
          <p className="text-sm text-muted-foreground">
            Create your first lipsync video to see it here
          </p>
        </div>
        <Link
          href="/"
          className="text-sm text-primary underline-offset-4 hover:underline"
        >
          Start creating
        </Link>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {jobs.map((job) => (
        <JobCard key={job.id} job={job} />
      ))}
    </div>
  )
}

function JobCard({ job }: { job: Job }) {
  const [videoError, setVideoError] = useState(false)

  const statusBadge = () => {
    switch (job.status) {
      case 'done':
        return <Badge variant="success" className="gap-1"><CheckCircle className="h-3 w-3" />Done</Badge>
      case 'processing':
        return <Badge variant="warning" className="gap-1"><Loader2 className="h-3 w-3 animate-spin" />Processing</Badge>
      case 'failed':
        return <Badge variant="destructive" className="gap-1"><XCircle className="h-3 w-3" />Failed</Badge>
      case 'queued':
        return <Badge variant="secondary" className="gap-1"><Clock className="h-3 w-3" />Queued</Badge>
    }
  }

  return (
    <div className="group overflow-hidden rounded-lg border bg-card transition-shadow hover:shadow-md">
      {/* Thumbnail / preview */}
      <div className="relative aspect-video bg-muted overflow-hidden">
        {job.status === 'done' && job.output_url && !videoError ? (
          <>
            <video
              src={job.output_url}
              className="h-full w-full object-cover"
              muted
              onError={() => setVideoError(true)}
            />
            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/30">
              <Play className="h-10 w-10 text-white" />
            </div>
          </>
        ) : (
          <div className="flex h-full items-center justify-center">
            {job.status === 'processing' ? (
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            ) : (
              <Video className="h-8 w-8 text-muted-foreground" />
            )}
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-3 space-y-2">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">
              {job.tts_text ? job.tts_text.slice(0, 50) + (job.tts_text.length > 50 ? '...' : '') : getFlowLabel(job.flow)}
            </p>
            <p className="text-xs text-muted-foreground">{formatDate(job.created_at)}</p>
          </div>
          {statusBadge()}
        </div>
        <Badge variant="outline" className="text-xs">{getFlowLabel(job.flow)}</Badge>
      </div>
    </div>
  )
}
