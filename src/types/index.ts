export type JobFlow = 'quick' | 'dub' | 'avatar'
export type JobStatus = 'queued' | 'processing' | 'done' | 'failed'

export interface Job {
  id: string
  user_id: string
  flow: JobFlow
  face_url: string
  audio_url: string
  tts_text?: string | null
  tts_voice?: string | null
  fal_request_id?: string | null
  fal_model?: string | null
  status: JobStatus
  progress?: number
  stage?: string
  error_message?: string | null
  output_url?: string | null
  thumbnail_url?: string | null
  duration_seconds?: number | null
  expression_scale?: number
  add_captions?: boolean
  quality?: string
  created_at: string
  updated_at: string
}

export interface Voice {
  id: string
  name: string
  lang: string
  gender: 'Male' | 'Female'
}

export interface UploadResult {
  url: string
  public_id: string
  duration?: number
}

export interface TTSResult {
  url: string
  duration?: number
}

export interface CaptionChunk {
  text: string
  timestamp: [number, number]
}

export interface CaptionsResult {
  text: string
  chunks: CaptionChunk[]
}

export interface LipsyncJobResult {
  job_id: string
  fal_request_id: string
}

export interface Avatar {
  id: string
  name: string
  imagePath: string
  description: string
}
