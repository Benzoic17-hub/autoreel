# AutoReel — AI Faceless Video Studio

AutoReel is a Next.js App Router studio for generating vertical **9:16 faceless videos** ready for TikTok, Instagram Reels, and YouTube Shorts.

## Features

- **5-Step Creation Wizard (`/create`)** with a live interactive 9:16 phone preview:
  1. **Niche or Custom Topic**: 10 viral presets + custom prompt editor with starter ideas.
  2. **Background Visuals**: 9:16 video backdrops with live looping previews.
  3. **Voice & Music**: 5 ElevenLabs studio narrator voices + background tracks with inline play/pause previews (and a clean Voice-Only option).
  4. **Styled Timed Captions**: 4 caption styles (`Bold Stroke`, `Neon Glow`, `Minimal Clean`, `Fire Pop`) automatically chunked into timed phrases on top of the video.
  5. **Review & Generate**: Quick step editing and live API readiness check.
- **Real-Time Multi-Stage Pipeline (`/loading`)**: Streams step-by-step progress (quota check → AI script preview → ElevenLabs voiceover → live Shotstack render polling) without single-request timeouts.
- **Export & Preview Studio (`/preview`)**: 9:16 video player, one-click MP4 download, script copy, isolated voiceover player, and daily quota display.
- **My Videos Library (`/videos`)**: Browse, search, replay, copy scripts, download, or remove previously rendered reels.
- **Secure API Settings (`/settings`)**: Configure OpenAI, ElevenLabs, and Shotstack keys with masked status badges (never exposing stored keys in plaintext).

## Getting Started

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment variables**

   Copy `.env.example` to `.env.local` and fill in your credentials:

   ```bash
   cp .env.example .env.local
   ```

   Required for full end-to-end rendering:
   - `DATABASE_URL` — Neon PostgreSQL connection string (hosts generated voiceover audio for Shotstack, tracks daily quota, and stores saved videos/keys).
   - `OPENAI_API_KEY` — Used for script generation (defaults to `gpt-4o-mini`; can also be saved in `/settings`).
   - `ELEVENLABS_API_KEY` — Used for AI voiceover synthesis (can also be saved in `/settings`).
   - `SHOTSTACK_API_KEY` — Used for 9:16 video compositing (can also be saved in `/settings`).
   - `NEXT_PUBLIC_APP_URL` — Publicly reachable URL of your deployment so Shotstack can fetch `/api/audio/:id`.

3. **Run the development server**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## Project Structure

```text
app/
  page.js                      # Marketing landing page with interactive preview
  create/page.js               # 5-step studio wizard + live 9:16 preview phone
  loading/page.js              # Multi-stage generation pipeline with live polling
  preview/page.js              # 9:16 player, MP4 download, script & audio export
  videos/page.js               # Generated video library
  settings/page.js             # Masked API key & backend readiness dashboard
  api/
    audio/[id]/route.js        # Streams cached MP3 voiceover for Shotstack
    generate-script/route.js   # OpenAI viral script endpoint
    generate-voice/route.js    # ElevenLabs TTS + Neon audio cache endpoint
    merge-video/route.js       # Shotstack async/sync render & status polling
    generate-video/route.js    # All-in-one server-side pipeline endpoint
    videos/route.js            # Library list, save, and delete API
    usage/check/route.js       # Daily free-quota check API
    settings/get|update/       # Masked settings status & partial update APIs
components/
  Icons.js                     # Crisp zero-dependency SVG icon set
  StudioShell.js               # Responsive sidebar & header workspace layout
  ReelPreviewPhone.js          # Live 9:16 preview device component
lib/
  constants.js                 # Niches, voices, footage, music, caption presets
  clientDevice.js              # Hydration-safe device ID & local library helpers
  db.js                        # Settings lookup, key masking, UTC daily quota
  services/pipeline.js         # Script, voice, caption chunking & Shotstack services
```
