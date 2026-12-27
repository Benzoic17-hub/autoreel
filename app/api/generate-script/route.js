import { generateScript } from '../../../lib/services/pipeline'

export async function POST(request) {
  try {
    const body = await request.json()
    const { script, model } = await generateScript({ topic: body?.topic })
    return Response.json({ success: true, script, model })
  } catch (error) {
    console.error('Script generation error:', error)
    return Response.json(
      {
        error: error.message || 'Failed to generate script',
        code: error.code || null,
      },
      { status: error.status || 500 }
    )
  }
}
