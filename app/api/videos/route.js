import sql, { isDatabaseConfigured } from '../utils/sql'
import { initDB } from '../utils/initDB'
import { getDailyUsage } from '../../../lib/db'

export const dynamic = 'force-dynamic'

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url)
    const deviceId = searchParams.get('deviceId')?.trim()
    const idParam = searchParams.get('id')

    if (!isDatabaseConfigured()) {
      return Response.json({
        success: true,
        videos: [],
        databaseConfigured: false,
      })
    }

    await initDB()

    if (idParam) {
      const numericId = Number(idParam)
      if (!Number.isInteger(numericId) || numericId <= 0) {
        return Response.json({ error: 'Invalid video ID' }, { status: 400 })
      }
      const rows = await sql`
        SELECT id, device_id, topic, script, video_url, audio_url, caption_style, voice_id, background_url, music_url, generated_at
        FROM video_usage
        WHERE id = ${numericId}
        LIMIT 1
      `
      if (!rows.length) {
        return Response.json({ error: 'Video not found' }, { status: 404 })
      }
      const r = rows[0]
      return Response.json({
        success: true,
        video: {
          id: r.id,
          topic: r.topic,
          script: r.script,
          videoUrl: r.video_url,
          audioUrl: r.audio_url,
          captionStyle: r.caption_style || 'bold',
          voiceId: r.voice_id,
          backgroundUrl: r.background_url,
          musicUrl: r.music_url,
          createdAt: r.generated_at,
        },
      })
    }

    if (!deviceId) {
      return Response.json({ error: 'deviceId is required' }, { status: 400 })
    }

    const rows = await sql`
      SELECT id, topic, script, video_url, audio_url, caption_style, voice_id, background_url, music_url, generated_at
      FROM video_usage
      WHERE device_id = ${deviceId}
      ORDER BY generated_at DESC
      LIMIT 30
    `

    const videos = rows.map((r) => ({
      id: r.id,
      topic: r.topic,
      script: r.script,
      videoUrl: r.video_url,
      audioUrl: r.audio_url,
      captionStyle: r.caption_style || 'bold',
      voiceId: r.voice_id,
      backgroundUrl: r.background_url,
      musicUrl: r.music_url,
      createdAt: r.generated_at,
    }))

    return Response.json({ success: true, videos, databaseConfigured: true })
  } catch (error) {
    console.error('Videos list error:', error)
    return Response.json({ error: 'Failed to load videos' }, { status: 500 })
  }
}

export async function POST(request) {
  try {
    const body = await request.json()
    const {
      deviceId,
      topic,
      script,
      videoUrl,
      audioUrl = null,
      captionStyle = 'bold',
      voiceId = null,
      backgroundUrl = null,
      musicUrl = null,
    } = body || {}

    if (!deviceId || !topic || !videoUrl) {
      return Response.json(
        { error: 'deviceId, topic, and videoUrl are required.' },
        { status: 400 }
      )
    }

    if (!isDatabaseConfigured()) {
      return Response.json({
        success: true,
        id: null,
        remaining: 2,
        databaseConfigured: false,
      })
    }

    await initDB()
    const inserted = await sql`
      INSERT INTO video_usage (
        device_id, topic, script, video_url, audio_url, caption_style, voice_id, background_url, music_url
      )
      VALUES (
        ${deviceId}, ${topic}, ${script || ''}, ${videoUrl}, ${audioUrl}, ${captionStyle}, ${voiceId}, ${backgroundUrl}, ${musicUrl}
      )
      RETURNING id, generated_at
    `

    const usage = await getDailyUsage(deviceId)
    return Response.json({
      success: true,
      id: inserted[0]?.id ?? null,
      createdAt: inserted[0]?.generated_at ?? new Date().toISOString(),
      remaining: usage.remaining,
      unlimited: usage.unlimited,
    })
  } catch (error) {
    console.error('Video save error:', error)
    return Response.json({ error: 'Failed to save video record' }, { status: 500 })
  }
}

export async function DELETE(request) {
  try {
    if (!isDatabaseConfigured()) {
      return Response.json({ success: true, deleted: false })
    }

    const { searchParams } = new URL(request.url)
    const id = Number(searchParams.get('id'))
    const deviceId = searchParams.get('deviceId')?.trim()

    if (!Number.isInteger(id) || id <= 0 || !deviceId) {
      return Response.json(
        { error: 'Valid id and deviceId are required.' },
        { status: 400 }
      )
    }

    await initDB()
    await sql`
      DELETE FROM video_usage
      WHERE id = ${id} AND device_id = ${deviceId}
    `
    return Response.json({ success: true, deleted: true })
  } catch (error) {
    console.error('Video delete error:', error)
    return Response.json({ error: 'Failed to delete video' }, { status: 500 })
  }
}
