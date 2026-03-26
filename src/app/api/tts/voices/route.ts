import { NextResponse } from 'next/server'

const VOICES = [
  { id: 'en-US-AriaNeural', name: 'Aria', lang: 'en-US', gender: 'Female' },
  { id: 'en-US-GuyNeural', name: 'Guy', lang: 'en-US', gender: 'Male' },
  { id: 'en-US-JennyNeural', name: 'Jenny', lang: 'en-US', gender: 'Female' },
  { id: 'en-US-TonyNeural', name: 'Tony', lang: 'en-US', gender: 'Male' },
  { id: 'en-US-EricNeural', name: 'Eric', lang: 'en-US', gender: 'Male' },
  { id: 'en-US-MichelleNeural', name: 'Michelle', lang: 'en-US', gender: 'Female' },
  { id: 'en-GB-SoniaNeural', name: 'Sonia', lang: 'en-GB', gender: 'Female' },
  { id: 'en-GB-RyanNeural', name: 'Ryan', lang: 'en-GB', gender: 'Male' },
  { id: 'en-GB-LibbyNeural', name: 'Libby', lang: 'en-GB', gender: 'Female' },
  { id: 'en-IN-NeerjaNeural', name: 'Neerja', lang: 'en-IN', gender: 'Female' },
  { id: 'en-AU-NatashaNeural', name: 'Natasha', lang: 'en-AU', gender: 'Female' },
  { id: 'en-AU-WilliamNeural', name: 'William', lang: 'en-AU', gender: 'Male' },
  { id: 'hi-IN-SwaraNeural', name: 'Swara', lang: 'hi-IN', gender: 'Female' },
  { id: 'hi-IN-MadhurNeural', name: 'Madhur', lang: 'hi-IN', gender: 'Male' },
  { id: 'es-ES-ElviraNeural', name: 'Elvira', lang: 'es-ES', gender: 'Female' },
  { id: 'es-ES-AlvaroNeural', name: 'Alvaro', lang: 'es-ES', gender: 'Male' },
  { id: 'es-MX-DaliaNeural', name: 'Dalia', lang: 'es-MX', gender: 'Female' },
  { id: 'fr-FR-DeniseNeural', name: 'Denise', lang: 'fr-FR', gender: 'Female' },
  { id: 'fr-FR-HenriNeural', name: 'Henri', lang: 'fr-FR', gender: 'Male' },
  { id: 'de-DE-KatjaNeural', name: 'Katja', lang: 'de-DE', gender: 'Female' },
  { id: 'de-DE-ConradNeural', name: 'Conrad', lang: 'de-DE', gender: 'Male' },
  { id: 'ja-JP-NanamiNeural', name: 'Nanami', lang: 'ja-JP', gender: 'Female' },
  { id: 'ja-JP-KeitaNeural', name: 'Keita', lang: 'ja-JP', gender: 'Male' },
  { id: 'zh-CN-XiaoxiaoNeural', name: 'Xiaoxiao', lang: 'zh-CN', gender: 'Female' },
  { id: 'zh-CN-YunxiNeural', name: 'Yunxi', lang: 'zh-CN', gender: 'Male' },
  { id: 'ar-SA-ZariyahNeural', name: 'Zariyah', lang: 'ar-SA', gender: 'Female' },
  { id: 'pt-BR-FranciscaNeural', name: 'Francisca', lang: 'pt-BR', gender: 'Female' },
  { id: 'pt-BR-AntonioNeural', name: 'Antonio', lang: 'pt-BR', gender: 'Male' },
  { id: 'ko-KR-SunHiNeural', name: 'SunHi', lang: 'ko-KR', gender: 'Female' },
  { id: 'ko-KR-InJoonNeural', name: 'InJoon', lang: 'ko-KR', gender: 'Male' },
  { id: 'it-IT-ElsaNeural', name: 'Elsa', lang: 'it-IT', gender: 'Female' },
  { id: 'ru-RU-SvetlanaNeural', name: 'Svetlana', lang: 'ru-RU', gender: 'Female' },
] as const

export async function GET() {
  return NextResponse.json({ voices: VOICES })
}
