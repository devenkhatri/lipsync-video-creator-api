import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase-server'
import { fal, getModelForFlow, buildFalInput } from '@/lib/fal'

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const {
      flow,
      face_url,
      audio_url,
      expression_scale = 1.0,
      add_captions = false,
      tts_text,
      tts_voice,
    } = body

    if (!flow || !face_url || !audio_url) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const model = getModelForFlow(flow)
    const falInput = buildFalInput(flow, face_url, audio_url, expression_scale)

    // Submit async job to fal.ai
     
    const { request_id } = await (fal.queue as any).submit(model, { input: falInput })

    // Save job to Supabase immediately with the request_id
    const { data: job, error } = await supabase
      .from('jobs')
      .insert({
        user_id: user.id,
        flow,
        face_url,
        audio_url,
        tts_text: tts_text ?? null,
        tts_voice: tts_voice ?? null,
        fal_request_id: request_id,
        fal_model: model,
        status: 'processing',
        expression_scale,
        add_captions,
      })
      .select()
      .single()

    if (error) {
      console.error('Supabase insert error:', error)
      throw new Error(error.message)
    }

    return NextResponse.json({ job_id: job.id, fal_request_id: request_id })
  } catch (err: any) {
    console.error('Lipsync route error:', err)
    return NextResponse.json({ error: err.message ?? 'Failed to start job' }, { status: 500 })
  }
}
