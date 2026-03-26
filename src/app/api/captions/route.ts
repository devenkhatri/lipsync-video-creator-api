import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  try {
    const { audio_url } = await req.json()

    if (!audio_url) {
      return NextResponse.json({ error: 'No audio URL provided' }, { status: 400 })
    }

    // Fetch audio from Cloudinary URL
    const audioResponse = await fetch(audio_url)
    if (!audioResponse.ok) throw new Error('Failed to fetch audio')
    const audioBlob = await audioResponse.blob()

    const HF_TOKEN = process.env.HF_TOKEN
    if (!HF_TOKEN) {
      return NextResponse.json({ error: 'HF_TOKEN not configured' }, { status: 500 })
    }

    const callHuggingFace = async () => {
      const response = await fetch(
        'https://api-inference.huggingface.co/models/openai/whisper-large-v3',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${HF_TOKEN}`,
            'Content-Type': audioBlob.type || 'audio/mpeg',
          },
          body: audioBlob,
        }
      )
      return response
    }

    let hfResponse = await callHuggingFace()

    // HF free tier may be cold (503) — retry once after 15s
    if (!hfResponse.ok && hfResponse.status === 503) {
      await new Promise((r) => setTimeout(r, 15000))
      hfResponse = await callHuggingFace()
    }

    if (!hfResponse.ok) {
      const errorText = await hfResponse.text()
      throw new Error(`Whisper inference failed: ${hfResponse.status} ${errorText}`)
    }

    const data = await hfResponse.json()
    return NextResponse.json({
      text: data.text ?? '',
      chunks: data.chunks ?? [],
    })
  } catch (err: any) {
    console.error('Captions route error:', err)
    return NextResponse.json({ error: err.message ?? 'Caption generation failed' }, { status: 500 })
  }
}
