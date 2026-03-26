import { v2 as cloudinary } from 'cloudinary'

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

export { cloudinary }

export async function uploadBufferToCloudinary(
  buffer: Buffer,
  options: {
    resource_type?: 'image' | 'video' | 'raw' | 'auto'
    folder?: string
  } = {}
): Promise<{ secure_url: string; public_id: string; duration?: number }> {
  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        {
          resource_type: options.resource_type ?? 'auto',
          folder: options.folder ?? 'lipsync',
          invalidate: true,
        },
        (error, result) => {
          if (error) reject(error)
          else
            resolve({
              secure_url: result!.secure_url,
              public_id: result!.public_id,
              duration: (result as any).duration,
            })
        }
      )
      .end(buffer)
  })
}

export async function uploadUrlToCloudinary(
  url: string,
  options: {
    resource_type?: 'image' | 'video' | 'raw' | 'auto'
    folder?: string
  } = {}
): Promise<{ secure_url: string; public_id: string; duration?: number }> {
  const result = await cloudinary.uploader.upload(url, {
    resource_type: options.resource_type ?? 'video',
    folder: options.folder ?? 'lipsync/outputs',
  })
  return {
    secure_url: result.secure_url,
    public_id: result.public_id,
    duration: (result as any).duration,
  }
}
