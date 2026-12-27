import sql, { isDatabaseConfigured } from '../../app/api/utils/sql.js'
import { initDB } from '../../app/api/utils/initDB.js'
import { getApiKey } from '../db.js'
import {
  DEFAULT_VOICE_ID,
  STYLES,
  VOICES,
  getCaptionById,
} from '../constants.js'

export function escapeHtml(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export function validateHttpsUrl(url, fallback = null) {
  if (!url || typeof url !== 'string') return fallback
  try {
    const parsed = new URL(url.trim())
    if (parsed.protocol === 'https:') return parsed.toString()
  } catch {
    // Invalid URL
  }
  return fallback
}

export function estimateSpeechDuration(script) {
  const words = String(script || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  // Average engaging short-form narration is ~2.45 words/second
  const rawSeconds = Math.ceil(words.length / 2.45) + 1.5
  return Math.max(12, Math.min(45, Number(rawSeconds.toFixed(1))))
}

export function chunkScriptIntoCaptions(script, totalDuration) {
  const cleanText = String(script || '')
    .replace(/\s+/g, ' ')
    .trim()

  if (!cleanText) return []

  const words = cleanText.split(' ')
  const chunks = []
  let current = []

  for (const word of words) {
    current.push(word)
    const endsPhrase = /[.!?,;:]$/.test(word)
    if (current.length >= 4 || (endsPhrase && current.length >= 2)) {
      chunks.push(current.join(' '))
      current = []
    }
  }
  if (current.length > 0) {
    if (chunks.length > 0 && current.length === 1) {
      chunks[chunks.length - 1] = `${chunks[chunks.length - 1]} ${current[0]}`
    } else {
      chunks.push(current.join(' '))
    }
  }

  // Weight each chunk by character count (+ small floor) so longer phrases stay up longer
  const weights = chunks.map((chunk) => Math.max(8, chunk.length))
  const totalWeight = weights.reduce((acc, w) => acc + w, 0)
  const usableDuration = Math.max(totalDuration - 0.5, 4)

  let cursor = 0.2
  return chunks.map((text, idx) => {
    const duration = Number(((weights[idx] / totalWeight) * usableDuration).toFixed(2))
    const start = Number(cursor.toFixed(2))
    cursor += duration
    return {
      text,
      start,
      length: Math.max(0.6, duration),
    }
  })
}

export async function generateScript({ topic }) {
  const cleanTopic = String(topic || '').trim()
  if (cleanTopic.length < 2) {
    const err = new Error('Please provide a topic of at least 2 characters.')
    err.status = 400
    throw err
  }
  if (cleanTopic.length > 300) {
    const err = new Error('Topic must be 300 characters or fewer.')
    err.status = 400
    throw err
  }

  const apiKey = await getApiKey('OPENAI_API_KEY')
  if (!apiKey) {
    const err = new Error('OpenAI API key is not configured. Add it in Settings.')
    err.status = 400
    err.code = 'MISSING_API_KEY'
    throw err
  }

  const model = process.env.OPENAI_MODEL || 'gpt-4o-mini'
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.85,
      max_tokens: 220,
      messages: [
        {
          role: 'system',
          content:
            'You are a viral short-form faceless video scriptwriter for TikTok, Reels, and YouTube Shorts. Write a punchy 20-30 second spoken narration (about 55 to 75 words). Start with an irresistible hook in the first sentence, deliver high-retention value or suspense, and end with a memorable closing line. Output ONLY the exact spoken words — no titles, no hashtags, no emojis, no markdown, and no stage directions.',
        },
        {
          role: 'user',
          content: `Write a viral 20-30 second faceless reel script about: ${cleanTopic}`,
        },
      ],
    }),
  })

  if (!response.ok) {
    const errText = await response.text()
    const err = new Error(`OpenAI request failed (${response.status}): ${errText.slice(0, 240)}`)
    err.status = response.status === 401 ? 401 : 502
    throw err
  }

  const data = await response.json()
  const rawScript = data?.choices?.[0]?.message?.content?.trim()
  if (!rawScript) {
    throw new Error('OpenAI returned an empty script. Please try again.')
  }

  // Strip surrounding quotation marks if the model added them
  const script = rawScript.replace(/^["']|["']$/g, '').trim()
  return { script, model }
}

export async function generateVoice({ script, voiceId, requestOrigin }) {
  const cleanScript = String(script || '').trim()
  if (!cleanScript) {
    const err = new Error('Script is required to generate voiceover.')
    err.status = 400
    throw err
  }

  if (!isDatabaseConfigured()) {
    const err = new Error(
      'DATABASE_URL is not configured. A Neon database is needed to host voiceover audio for video rendering.'
    )
    err.status = 400
    err.code = 'DATABASE_NOT_CONFIGURED'
    throw err
  }

  const apiKey = await getApiKey('ELEVENLABS_API_KEY')
  if (!apiKey) {
    const err = new Error('ElevenLabs API key is not configured. Add it in Settings.')
    err.status = 400
    err.code = 'MISSING_API_KEY'
    throw err
  }

  const allowedVoice = VOICES.find((v) => v.id === voiceId)
  const resolvedVoiceId = allowedVoice ? allowedVoice.id : DEFAULT_VOICE_ID
  const modelId = process.env.ELEVENLABS_MODEL_ID || 'eleven_multilingual_v2'

  const elevenRes = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${resolvedVoiceId}`,
    {
      method: 'POST',
      headers: {
        Accept: 'audio/mpeg',
        'Content-Type': 'application/json',
        'xi-api-key': apiKey,
      },
      body: JSON.stringify({
        text: cleanScript,
        model_id: modelId,
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.75,
        },
      }),
    }
  )

  if (!elevenRes.ok) {
    const errText = await elevenRes.text()
    const err = new Error(
      `ElevenLabs request failed (${elevenRes.status}): ${errText.slice(0, 240)}`
    )
    err.status = elevenRes.status === 401 ? 401 : 502
    throw err
  }

  const audioBuffer = await elevenRes.arrayBuffer()
  const base64Audio = Buffer.from(audioBuffer).toString('base64')

  await initDB()
  const result = await sql`
    INSERT INTO audio_cache (audio_data, created_at)
    VALUES (${base64Audio}, NOW())
    RETURNING id
  `
  const audioId = result[0].id
  const configuredOrigin = process.env.NEXT_PUBLIC_APP_URL?.trim()?.replace(/\/+$/, '')
  const fallbackOrigin = (requestOrigin || 'http://localhost:3000').replace(/\/+$/, '')
  const baseUrl = configuredOrigin || fallbackOrigin
  const audioUrl = `${baseUrl}/api/audio/${audioId}`

  return { audioUrl, audioId, voiceId: resolvedVoiceId }
}

export function buildShotstackPayload({
  script,
  audioUrl,
  backgroundUrl,
  musicUrl,
  captionStyle,
}) {
  const duration = estimateSpeechDuration(script)
  const bgVideo = validateHttpsUrl(backgroundUrl, STYLES[0].url)
  const validMusic =
    musicUrl && musicUrl !== 'none' ? validateHttpsUrl(musicUrl, null) : null
  const captionPreset = getCaptionById(captionStyle)
  const captionChunks = chunkScriptIntoCaptions(script, duration)

  // Tile background video cleanly across the full voiceover duration so footage never freezes
  const SEGMENT_LENGTH = 12
  const videoClips = []
  for (let start = 0; start < duration; start += SEGMENT_LENGTH) {
    const remaining = Number(Math.min(SEGMENT_LENGTH, duration - start).toFixed(2))
    if (remaining <= 0.1) break
    videoClips.push({
      asset: {
        type: 'video',
        src: bgVideo,
        volume: 0,
      },
      start: Number(start.toFixed(2)),
      length: remaining,
      fit: 'cover',
    })
  }

  // Build timed HTML caption clips on Track 0 (Shotstack renders Track 0 on TOP)
  const captionClips = captionChunks.map((chunk) => ({
    asset: {
      type: 'html',
      html: `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;padding:80px 64px;text-align:center;box-sizing:border-box;"><p style="margin:0;${captionPreset.shotstackStyle}">${escapeHtml(chunk.text)}</p></div>`,
      width: 1080,
      height: 1920,
    },
    start: chunk.start,
    length: chunk.length,
    position: 'center',
    opacity: 0.98,
  }))

  const timeline = {
    background: '#000000',
    tracks: [
      // Track 0: Top overlay — Timed captions
      { clips: captionClips },
      // Track 1: Visual backdrop — 9:16 cover footage (muted)
      { clips: videoClips },
      // Track 2: Primary narration audio
      {
        clips: [
          {
            asset: {
              type: 'audio',
              src: audioUrl,
              volume: 1,
            },
            start: 0,
            length: duration,
          },
        ],
      },
    ],
  }

  // Optional background soundtrack mixed gently underneath the narration
  if (validMusic) {
    timeline.soundtrack = {
      src: validMusic,
      effect: 'fadeInFadeOut',
      volume: 0.16,
    }
  }

  return {
    timeline,
    output: {
      format: 'mp4',
      resolution: 'sd',
      aspectRatio: '9:16',
      fps: 30,
    },
  }
}

function getShotstackBaseUrl() {
  const env = process.env.SHOTSTACK_ENV === 'v1' ? 'v1' : 'stage'
  return `https://api.shotstack.io/${env}`
}

export async function startVideoRender({
  script,
  audioUrl,
  backgroundUrl,
  musicUrl,
  captionStyle,
}) {
  if (!script || !audioUrl) {
    const err = new Error('Script and audioUrl are required to render video.')
    err.status = 400
    throw err
  }

  const apiKey = await getApiKey('SHOTSTACK_API_KEY')
  if (!apiKey) {
    const err = new Error('Shotstack API key is not configured. Add it in Settings.')
    err.status = 400
    err.code = 'MISSING_API_KEY'
    throw err
  }

  const payload = buildShotstackPayload({
    script,
    audioUrl,
    backgroundUrl,
    musicUrl,
    captionStyle,
  })

  const shotstackRes = await fetch(`${getShotstackBaseUrl()}/render`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
    },
    body: JSON.stringify(payload),
  })

  if (!shotstackRes.ok) {
    const errText = await shotstackRes.text()
    const err = new Error(
      `Shotstack render submission failed (${shotstackRes.status}): ${errText.slice(0, 240)}`
    )
    err.status = shotstackRes.status === 401 ? 401 : 502
    throw err
  }

  const submitData = await shotstackRes.json()
  const renderId = submitData?.response?.id
  if (!renderId) {
    throw new Error('Shotstack did not return a render ID.')
  }

  return { renderId, status: 'queued' }
}

export async function getVideoRenderStatus(renderId) {
  if (!renderId || !/^[a-zA-Z0-9_-]{8,80}$/.test(renderId)) {
    const err = new Error('Invalid renderId')
    err.status = 400
    throw err
  }

  const apiKey = await getApiKey('SHOTSTACK_API_KEY')
  if (!apiKey) {
    const err = new Error('Shotstack API key is not configured.')
    err.status = 400
    throw err
  }

  const statusRes = await fetch(`${getShotstackBaseUrl()}/render/${renderId}`, {
    headers: { 'x-api-key': apiKey },
    cache: 'no-store',
  })

  if (!statusRes.ok) {
    const errText = await statusRes.text()
    const err = new Error(
      `Shotstack status check failed (${statusRes.status}): ${errText.slice(0, 200)}`
    )
    err.status = 502
    throw err
  }

  const statusData = await statusRes.json()
  const status = statusData?.response?.status || 'queued'
  const videoUrl = statusData?.response?.url || null
  const errorMessage = statusData?.response?.error || null

  return {
    renderId,
    status,
    videoUrl,
    error: errorMessage,
  }
}

export async function mergeVideoAndWait(options) {
  const { renderId } = await startVideoRender(options)

  for (let attempt = 0; attempt < 90; attempt++) {
    await new Promise((resolve) => setTimeout(resolve, 1500))
    const check = await getVideoRenderStatus(renderId)
    if (check.status === 'done' && check.videoUrl) {
      return { renderId, videoUrl: check.videoUrl }
    }
    if (check.status === 'failed') {
      throw new Error(check.error || 'Shotstack rendering failed.')
    }
  }

  throw new Error('Video rendering timed out. Please try again.')
}
