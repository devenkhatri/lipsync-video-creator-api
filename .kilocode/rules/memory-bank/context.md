# Active Context: LipSync AI Video Creator

## Current State

**Project Status**: ✅ Full application implemented

A Next.js 16 web app for creating lip-synced AI videos using free third-party APIs (fal.ai, Edge-TTS, Cloudinary, Supabase, Hugging Face).

## Recently Completed

- [x] Full project scaffold with TypeScript, Tailwind CSS 4, shadcn/ui components
- [x] Supabase auth (email/password) with middleware protecting all routes
- [x] File upload API route (`/api/upload`) → Cloudinary
- [x] TTS API route (`/api/tts`) using edge-tts-node (MsEdgeTTS)
- [x] TTS voices endpoint (`/api/tts/voices`) — 32 curated voices
- [x] Lipsync job submission (`/api/lipsync`) → fal.ai SadTalker/MuseTalk
- [x] Job polling endpoint (`/api/lipsync/[jobId]`) with Cloudinary re-upload
- [x] Jobs library endpoint (`/api/jobs`)
- [x] Captions endpoint (`/api/captions`) via Hugging Face Whisper
- [x] FaceUploader component with client-side FaceDetector API support
- [x] AudioInput component (Upload/Record/Type-text tabs)
- [x] AudioRecorder with live level visualization
- [x] VoicePicker grouped by language
- [x] JobPoller with 3s polling loop and progress bar
- [x] VideoPlayer with controls, fullscreen, download
- [x] LibraryGrid with skeleton loading and empty state
- [x] Navbar with Create dropdown
- [x] Landing page (/) with flow feature cards
- [x] Quick Create page (`/create/quick`)
- [x] Dubbing page (`/create/dub`)
- [x] Avatar page (`/create/avatar`) with 4 preset avatars
- [x] Library page (`/library`)
- [x] Login page (`/login`)
- [x] Signup page (`/signup`)
- [x] next.config.ts with Cloudinary image domains
- [x] .env.local.example with all required variables

## Current Structure

```
src/
├── app/
│   ├── page.tsx                    # Landing / dashboard
│   ├── layout.tsx                  # Root layout with Toaster
│   ├── globals.css                 # CSS variables + Tailwind
│   ├── login/page.tsx
│   ├── signup/page.tsx
│   ├── library/page.tsx
│   ├── create/
│   │   ├── quick/page.tsx
│   │   ├── dub/page.tsx
│   │   └── avatar/page.tsx
│   └── api/
│       ├── upload/route.ts
│       ├── tts/route.ts
│       ├── tts/voices/route.ts
│       ├── lipsync/route.ts
│       ├── lipsync/[jobId]/route.ts
│       ├── captions/route.ts
│       └── jobs/route.ts
├── components/
│   ├── ui/                         # button, card, input, label, tabs, select, etc.
│   ├── navbar.tsx
│   ├── face-uploader.tsx
│   ├── audio-input.tsx
│   ├── audio-recorder.tsx
│   ├── voice-picker.tsx
│   ├── job-poller.tsx
│   ├── video-player.tsx
│   └── library-grid.tsx
├── lib/
│   ├── cloudinary.ts
│   ├── fal.ts
│   ├── store.ts (Zustand)
│   ├── supabase-client.ts
│   ├── supabase-server.ts
│   └── utils.ts
├── types/index.ts
└── middleware.ts                   # Auth guard, redirects to /login
```

## Setup Required

Before running, the user must:
1. Create `.env.local` from `.env.local.example`
2. Set up Supabase project and run the SQL schema (in the prompt)
3. Get fal.ai API key (free credits on signup)
4. Set up Cloudinary free account
5. Get Hugging Face token (optional, for captions)
6. Add avatar images to `public/avatars/` (avatar1.jpg through avatar4.jpg)

## Session History

| Date | Changes |
|------|---------|
| Initial | Template created with base setup |
| 2026-03-26 | Full LipSync AI Video Creator app implemented |
