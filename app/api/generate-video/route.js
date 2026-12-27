import sql, { isDatabaseConfigured } from '../utils/sql'
import { initDB } from '../utils/initDB'
import { getDailyUsage } from '../../../lib/db'
import {
  generateScript,
  generateVoice,
  mergeVideoAndWait,
} from '../../../lib/services/pipeline'

export async function POST(request) {
  try {
    const body = await request.json()
    const {
      deviceId,
      topic,
      backgroundUrl,
      musicUrl = null,
      captionStyle = 'bold',
      voiceId,
    } = body || {}

    if (!deviceId || !topic) {
      return Response.json(
        { error: 'Device ID and topic are required.' },
        { status: 400 }
      )
    }

    const usage = await getDailyUsage(deviceId)
    if (!usage.canGenerate) {
      return Response.json(
        {
          error: `Daily limit reached. You have used all ${usage.limit} free videos today.`,
          code: 'QUOTA_EXCEEDED',
        },
        { status: 429 }
      )
    }

    const requestOrigin = new URL(request.url).origin

    // Step 1: Generate script directly (no brittle HTTP self-fetch)
    const { script } = await generateScript({ topic })

    // Step 2: Generate voiceover
    const { audioUrl, voiceId: resolvedVoiceId } = await generateVoice({
      script,
      voiceId,
      requestOrigin,
    })

    // Step 3: Render final 9:16 video with captions + optional background music
    const { videoUrl } = await mergeVideoAndWait({
      script,
      audioUrl,
      backgroundUrl,
      musicUrl,
      captionStyle,
    })

    // Step 4: Record usage in database
    let savedId = null
    if (isDatabaseConfigured()) {
      await initDB()
      const inserted = await sql`
        INSERT INTO video_usage (
          device_id, topic, script, video_url, audio_url, caption_style, voice_id, background_url, music_url
        )
        VALUES (
          ${deviceId}, ${topic}, ${script}, ${videoUrl}, ${audioUrl}, ${captionStyle}, ${resolvedVoiceId}, ${backgroundUrl || null}, ${musicUrl || null}
        )
        RETURNING id
      `
      savedId = inserted[0]?.id ?? null
    }

    const remaining = usage.unlimited
      ? usage.limit
      : Math.max(0, usage.remaining - 1)

    return Response.json({
      success: true,
      id: savedId,
      script,
      audioUrl,
      videoUrl,
      captionStyle,
      voiceId: resolvedVoiceId,
      remaining,
      unlimited: usage.unlimited,
    })
  } catch (error) {
    console.error('Generate video error:', error)
    return Response.json(
      {
        error: error.message || 'Failed to generate video',
        code: error.code || null,
      },
      { status: error.status || 500 }
    )
  }
}
