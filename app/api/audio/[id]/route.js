import sql, { isDatabaseConfigured } from '../../utils/sql'

export async function GET(request, { params }) {
  try {
    if (!isDatabaseConfigured()) {
      return new Response('Database not configured', { status: 503 })
    }

    const numericId = Number(params?.id)
    if (!Number.isInteger(numericId) || numericId <= 0) {
      return new Response('Invalid audio ID', { status: 400 })
    }

    const result = await sql`
      SELECT audio_data FROM audio_cache WHERE id = ${numericId} LIMIT 1
    `
    if (!result.length) {
      return new Response('Audio not found', { status: 404 })
    }

    const buffer = Buffer.from(result[0].audio_data, 'base64')
    return new Response(buffer, {
      status: 200,
      headers: {
        'Content-Type': 'audio/mpeg',
        'Content-Length': buffer.length.toString(),
        'Accept-Ranges': 'bytes',
        'Cache-Control': 'public, max-age=86400, immutable',
      },
    })
  } catch (error) {
    console.error('Audio fetch error:', error)
    return new Response('Failed to load audio', { status: 500 })
  }
}
