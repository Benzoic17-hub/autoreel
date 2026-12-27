import { generateVoice } from '../../../lib/services/pipeline'

export async function POST(request) {
  try {
    const body = await request.json()
    const requestOrigin = new URL(request.url).origin
    const result = await generateVoice({
      script: body?.script,
      voiceId: body?.voiceId,
      requestOrigin,
    })
    return Response.json({ success: true, ...result })
  } catch (error) {
    console.error('Voice generation error:', error)
    return Response.json(
      {
        error: error.message || 'Failed to generate voiceover',
        code: error.code || null,
      },
      { status: error.status || 500 }
    )
  }
}
