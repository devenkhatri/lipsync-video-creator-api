# LipSync Video Creator

An AI-powered web application for creating lipsync videos — animate a photo with audio, dub existing videos, or generate talking-head clips from preset avatars. Built with Next.js 16, Supabase, FAL.ai, and Cloudinary.

---

## Features

- **Quick Create** — Upload a photo + audio (or type text-to-speech) to generate a talking-head video via SadTalker
- **Dubbing** — Replace the audio track in an existing video using MuseTalk
- **Avatar** — Choose a preset avatar and provide a script to generate speech-driven animation
- **Text-to-Speech** — 400+ voices via Microsoft Edge TTS, no API key required
- **Video Library** — Browse and download all your previously created videos
- **Auto Captions** — Optionally generate subtitles via Hugging Face Whisper
- **Real-time Progress** — Live job status polling with progress indicators

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Auth & Database | Supabase |
| AI Lipsync | FAL.ai (SadTalker, MuseTalk) |
| Media Storage | Cloudinary |
| Text-to-Speech | edge-tts-node (Microsoft Edge TTS) |
| Speech-to-Text | Hugging Face Whisper (optional) |
| UI | Radix UI + Tailwind CSS |
| State | Zustand |

---

## Prerequisites

- **Node.js** 18+ or **Bun** 1.0+
- Accounts on the following services (free tiers available):
  - [Supabase](https://supabase.com) — auth and database
  - [Cloudinary](https://cloudinary.com) — media storage and CDN
  - [FAL.ai](https://fal.ai) — GPU inference for lipsync models
  - [Hugging Face](https://huggingface.co) — optional, for auto captions

---

## Installation

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd lipsync-video-creator-api

# 2. Install dependencies (choose one)
bun install
# or
npm install

# 3. Create your local environment file
cp .env.local.example .env.local   # if example exists, otherwise create manually
```

---

## Environment Variables

Create a `.env.local` file in the project root with the following variables:

```bash
# ─── Supabase ─────────────────────────────────────────────────────────────────
# Your project URL — found in Supabase Dashboard > Settings > API
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co

# Anon/public key — safe to expose in the browser
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...

# Service role key — NEVER expose this in the browser; server-side only
SUPABASE_SERVICE_ROLE_KEY=eyJ...

# ─── Cloudinary ───────────────────────────────────────────────────────────────
# Your cloud name — shown on the Cloudinary Dashboard
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your-cloud-name

# API Key and Secret — found in Cloudinary Dashboard > Settings > API Keys
CLOUDINARY_API_KEY=123456789012345
CLOUDINARY_API_SECRET=your-api-secret

# ─── FAL.ai ───────────────────────────────────────────────────────────────────
# Your FAL API key — found at fal.ai/dashboard/keys
FAL_KEY=fal-...

# ─── Hugging Face (optional — required only for auto captions) ─────────────────
# Personal access token — found at huggingface.co/settings/tokens
HF_TOKEN=hf_...
```

---

## Service Setup

### 1. Supabase

#### Create a Project
1. Go to [supabase.com](https://supabase.com) and create a new project
2. Wait for the project to finish provisioning (~2 minutes)
3. Navigate to **Settings > API** and copy:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public** key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role** key → `SUPABASE_SERVICE_ROLE_KEY`

#### Enable Email Auth
1. Go to **Authentication > Providers**
2. Ensure **Email** provider is enabled
3. Optionally disable email confirmation for local development (**Authentication > Settings > Disable email confirmations**)

#### Create the `jobs` Table
Open the **SQL Editor** in your Supabase dashboard and run the following:

```sql
create table public.jobs (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid references auth.users(id) on delete cascade not null,
  flow              text not null,
  face_url          text not null,
  audio_url         text not null,
  tts_text          text,
  tts_voice         text,
  fal_request_id    text,
  fal_model         text,
  status            text not null default 'queued',
  progress          integer,
  stage             text,
  error_message     text,
  output_url        text,
  thumbnail_url     text,
  duration_seconds  numeric,
  expression_scale  numeric default 1,
  add_captions      boolean default false,
  quality           text,
  created_at        timestamptz default now(),
  updated_at        timestamptz default now()
);

-- Enable Row Level Security
alter table public.jobs enable row level security;

-- Policy: users can read their own jobs
create policy "Users can view own jobs"
  on public.jobs for select
  using (auth.uid() = user_id);

-- Policy: users can create their own jobs
create policy "Users can insert own jobs"
  on public.jobs for insert
  with check (auth.uid() = user_id);

-- Policy: service role can update any job (for background processing)
create policy "Service role can update jobs"
  on public.jobs for update
  using (true);
```

---

### 2. Cloudinary

1. Create a free account at [cloudinary.com](https://cloudinary.com)
2. From the **Dashboard**, copy your **Cloud name** → `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`
3. Go to **Settings > API Keys**, copy:
   - **API Key** → `CLOUDINARY_API_KEY`
   - **API Secret** → `CLOUDINARY_API_SECRET`
4. No additional configuration is needed — the app uploads via signed API calls server-side

---

### 3. FAL.ai

1. Create an account at [fal.ai](https://fal.ai)
2. Go to **Dashboard > API Keys** and create a new key
3. Copy the key → `FAL_KEY`

The app uses two FAL models:
- **SadTalker** (`fal-ai/sadtalker`) — photo to talking-head video
- **MuseTalk** (`fal-ai/musetalk`) — video audio replacement/dubbing

Both are billed per inference on fal.ai's pay-as-you-go pricing.

---

### 4. Hugging Face (Optional)

Auto-captions use the Whisper speech recognition API on Hugging Face. This is entirely optional — if `HF_TOKEN` is not set, the captions feature will be unavailable.

1. Create an account at [huggingface.co](https://huggingface.co)
2. Go to **Settings > Access Tokens** and create a token with **Read** permissions
3. Copy the token → `HF_TOKEN`

---

## Running the App

```bash
# Development server (with hot reload)
bun dev
# or
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser. You will be redirected to `/login` if not authenticated.

```bash
# Production build
bun run build
bun start

# Type checking
bun run typecheck

# Linting
bun run lint
```

---

## Project Structure

```
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── captions/route.ts       # Whisper speech-to-text
│   │   │   ├── jobs/route.ts           # Fetch user job history
│   │   │   ├── lipsync/
│   │   │   │   ├── route.ts            # Submit lipsync job to FAL.ai
│   │   │   │   └── [jobId]/route.ts    # Poll job status
│   │   │   ├── tts/
│   │   │   │   ├── route.ts            # Generate TTS audio
│   │   │   │   └── voices/route.ts     # List available TTS voices
│   │   │   └── upload/route.ts         # Upload media to Cloudinary
│   │   ├── create/
│   │   │   ├── quick/page.tsx          # Photo + audio → video
│   │   │   ├── dub/page.tsx            # Replace audio in video
│   │   │   └── avatar/page.tsx         # Preset avatar + script
│   │   ├── library/page.tsx            # Video library
│   │   ├── login/page.tsx              # Sign in
│   │   ├── signup/page.tsx             # Sign up
│   │   └── page.tsx                    # Home / landing
│   ├── components/
│   │   ├── audio-input.tsx             # Upload / record / TTS input
│   │   ├── audio-recorder.tsx          # Browser microphone recorder
│   │   ├── face-uploader.tsx           # Photo/video upload
│   │   ├── job-poller.tsx              # Live job status polling
│   │   ├── library-grid.tsx            # Video library grid
│   │   ├── navbar.tsx                  # Top navigation
│   │   ├── video-player.tsx            # Video player with download
│   │   ├── voice-picker.tsx            # TTS voice selector
│   │   └── ui/                         # Radix UI primitives
│   ├── lib/
│   │   ├── cloudinary.ts               # Cloudinary upload helpers
│   │   ├── fal.ts                      # FAL.ai client + model config
│   │   ├── store.ts                    # Zustand global state
│   │   ├── supabase-client.ts          # Browser Supabase client
│   │   ├── supabase-server.ts          # Server-side Supabase client
│   │   └── utils.ts                    # Shared utilities
│   ├── types/index.ts                  # TypeScript interfaces
│   └── middleware.ts                   # Auth middleware (route protection)
├── next.config.ts
├── tailwind.config.ts
└── tsconfig.json
```

---

## API Reference

All API routes require an authenticated Supabase session (cookie-based). The middleware at `src/middleware.ts` enforces this for all routes except `/login`, `/signup`, and `/api/*`.

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/upload` | Upload a media file (image/video/audio) to Cloudinary |
| `POST` | `/api/lipsync` | Submit a new lipsync job (SadTalker or MuseTalk) |
| `GET` | `/api/lipsync/[jobId]` | Poll the status and progress of a job |
| `GET` | `/api/jobs` | Fetch the current user's last 50 jobs |
| `POST` | `/api/tts` | Generate TTS audio from text using Edge TTS |
| `GET` | `/api/tts/voices` | List all available TTS voices |
| `POST` | `/api/captions` | Generate captions for a video via Whisper |

---

## Available Scripts

| Command | Description |
|---------|-------------|
| `bun dev` / `npm run dev` | Start development server on port 3000 |
| `bun run build` / `npm run build` | Build for production |
| `bun start` / `npm start` | Start production server |
| `bun run lint` / `npm run lint` | Run ESLint |
| `bun run typecheck` / `npm run typecheck` | Run TypeScript type checking |
