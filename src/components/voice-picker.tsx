'use client'
import { useEffect, useState } from 'react'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { Voice } from '@/types'

interface VoicePickerProps {
  value: string
  onChange: (voiceId: string) => void
}

export function VoicePicker({ value, onChange }: VoicePickerProps) {
  const [voices, setVoices] = useState<Voice[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/tts/voices')
      .then((r) => r.json())
      .then((data) => {
        setVoices(data.voices ?? [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  // Group by language
  const grouped = voices.reduce<Record<string, Voice[]>>((acc, v) => {
    if (!acc[v.lang]) acc[v.lang] = []
    acc[v.lang].push(v)
    return acc
  }, {})

  return (
    <Select value={value} onValueChange={onChange} disabled={loading}>
      <SelectTrigger className="w-full">
        <SelectValue placeholder={loading ? 'Loading voices...' : 'Select a voice'} />
      </SelectTrigger>
      <SelectContent>
        {Object.entries(grouped).map(([lang, langVoices]) => (
          <SelectGroup key={lang}>
            <SelectLabel>{lang}</SelectLabel>
            {langVoices.map((v) => (
              <SelectItem key={v.id} value={v.id}>
                {v.name} ({v.gender})
              </SelectItem>
            ))}
          </SelectGroup>
        ))}
      </SelectContent>
    </Select>
  )
}
