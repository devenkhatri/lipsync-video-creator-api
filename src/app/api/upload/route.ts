import { NextRequest, NextResponse } from 'next/server'
import { uploadBufferToCloudinary } from '@/lib/cloudinary'

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData()
    const file = formData.get('file') as File | null
    const type = (formData.get('type') as string) ?? 'face'

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    let resourceType: 'image' | 'video' | 'raw' | 'auto' = 'auto'
    let folder = 'lipsync/face'

    if (type === 'audio') {
      resourceType = 'video' // Cloudinary uses 'video' for audio
      folder = 'lipsync/audio'
    } else if (type === 'video') {
      resourceType = 'video'
      folder = 'lipsync/source-video'
    } else {
      resourceType = 'image'
      folder = 'lipsync/face'
    }

    const result = await uploadBufferToCloudinary(buffer, {
      resource_type: resourceType,
      folder,
    })

    return NextResponse.json({
      url: result.secure_url,
      public_id: result.public_id,
      duration: result.duration,
    })
  } catch (err: any) {
    console.error('Upload error:', err)
    return NextResponse.json({ error: err.message ?? 'Upload failed' }, { status: 500 })
  }
}
