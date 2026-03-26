import { NextRequest, NextResponse } from 'next/server'
import { MsEdgeTTS, OUTPUT_FORMAT } from 'edge-tts-node'
import { uploadBufferToCloudinary } from '@/lib/cloudinary'

async function synthesize(text: string, voice: string): Promise<Buffer> {
  const tts = new MsEdgeTTS({ enableLogger: false })
  await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3)

  return new Promise<Buffer>((resolve, reject) => {
    const stream = tts.toStream(text)
    const chunks: Buffer[] = []

    stream.on('data', (chunk: Buffer) => chunks.push(chunk))
    stream.on('end', () => {
      tts.close()
      resolve(Buffer.concat(chunks))
    })
    stream.on('error', (err: Error) => {
      tts.close()
      reject(err)
    })
  })
}

export async function POST(req: NextRequest) {
  try {
    const { text, voice = 'en-US-AriaNeural' } = await req.json()

    if (!text || !text.trim()) {
      return NextResponse.json({ error: 'No text provided' }, { status: 400 })
    }

    const audioBuffer = await synthesize(text.trim(), voice)

    // Upload to Cloudinary
    const result = await uploadBufferToCloudinary(audioBuffer, {
      resource_type: 'video', // Cloudinary uses 'video' for audio files
      folder: 'lipsync/tts',
    })

    return NextResponse.json({
      url: result.secure_url,
      duration: result.duration,
    })
  } catch (err: any) {
    console.error('TTS route error:', err)
    return NextResponse.json({ error: err.message ?? 'TTS failed' }, { status: 500 })
  }
}
