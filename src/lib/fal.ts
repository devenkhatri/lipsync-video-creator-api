import { fal } from '@fal-ai/client'

fal.config({ credentials: process.env.FAL_KEY })

export { fal }

export const FAL_MODELS = {
  sadtalker: 'fal-ai/sadtalker',
  musetalk: 'fal-ai/musetalk',
} as const

export type FalModel = (typeof FAL_MODELS)[keyof typeof FAL_MODELS]

export function getModelForFlow(flow: string): FalModel {
  return flow === 'dub' ? FAL_MODELS.musetalk : FAL_MODELS.sadtalker
}

export function buildFalInput(
  flow: string,
  face_url: string,
  audio_url: string,
  expression_scale = 1.0
) {
  if (flow === 'dub') {
    return {
      video_url: face_url,
      audio_url: audio_url,
    }
  }
  return {
    source_image_url: face_url,
    driven_audio_url: audio_url,
    expression_scale: expression_scale,
    enhancer: 'gfpgan',
    still_mode: false,
    preprocess: 'crop',
  }
}
