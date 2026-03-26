import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase-server'
import { fal } from '@/lib/fal'
import { uploadUrlToCloudinary } from '@/lib/cloudinary'

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ jobId: string }> }
) {
  try {
    const { jobId } = await params
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: job } = await supabase
      .from('jobs')
      .select('*')
      .eq('id', jobId)
      .eq('user_id', user.id)
      .single()

    if (!job) {
      return NextResponse.json({ error: 'Job not found' }, { status: 404 })
    }

    // If already done or failed, return cached result
    if (job.status === 'done' || job.status === 'failed') {
      return NextResponse.json(job)
    }

    if (!job.fal_request_id || !job.fal_model) {
      return NextResponse.json({ ...job, status: 'processing', progress: 5, stage: 'Submitting...' })
    }

    // Poll fal.ai for current status
     
    const falStatus = await (fal.queue as any).status(job.fal_model, {
      requestId: job.fal_request_id,
      logs: false,
    })

    if (falStatus.status === 'COMPLETED') {
      // Fetch the actual result
      const result = await (fal.queue as any).result(job.fal_model, {
        requestId: job.fal_request_id,
      })

      // fal.ai returns a video URL — re-upload to Cloudinary for persistent storage
      const falVideoUrl =
        (result.data as any)?.video?.url ?? (result.data as any)?.output?.url

      if (!falVideoUrl) {
        await supabase
          .from('jobs')
          .update({
            status: 'failed',
            error_message: 'No video URL in fal.ai response',
            updated_at: new Date().toISOString(),
          })
          .eq('id', job.id)
        return NextResponse.json({ ...job, status: 'failed', error_message: 'No video URL' })
      }

      // Upload fal output to Cloudinary
      const cloudResult = await uploadUrlToCloudinary(falVideoUrl, {
        resource_type: 'video',
        folder: 'lipsync/outputs',
      })

      // Update Supabase
      const { data: updatedJob } = await supabase
        .from('jobs')
        .update({
          status: 'done',
          output_url: cloudResult.secure_url,
          duration_seconds: cloudResult.duration,
          progress: 100,
          updated_at: new Date().toISOString(),
        })
        .eq('id', job.id)
        .select()
        .single()

      return NextResponse.json(updatedJob ?? { ...job, status: 'done', output_url: cloudResult.secure_url })
    }

    if (falStatus.status === 'FAILED') {
      await supabase
        .from('jobs')
        .update({
          status: 'failed',
          error_message: 'fal.ai job failed',
          updated_at: new Date().toISOString(),
        })
        .eq('id', job.id)
      return NextResponse.json({ ...job, status: 'failed', error_message: 'fal.ai job failed' })
    }

    // Still in queue or processing
    const progress = falStatus.status === 'IN_QUEUE' ? 10 : 50
    const stage =
      falStatus.status === 'IN_QUEUE' ? 'Waiting in queue...' : 'Generating lipsync video...'

     
    return NextResponse.json({ ...job, status: 'processing', progress, stage })
  } catch (err: any) {
    console.error('Job poll error:', err)
    return NextResponse.json({ error: err.message ?? 'Poll failed' }, { status: 500 })
  }
}
