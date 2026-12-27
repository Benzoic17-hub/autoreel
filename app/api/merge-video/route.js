import {
  getVideoRenderStatus,
  mergeVideoAndWait,
  startVideoRender,
} from '../../../lib/services/pipeline'

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url)
    const renderId = searchParams.get('renderId')
    const status = await getVideoRenderStatus(renderId)
    return Response.json({ success: true, ...status })
  } catch (error) {
    console.error('Render status error:', error)
    return Response.json(
      { error: error.message || 'Failed to check render status' },
      { status: error.status || 500 }
    )
  }
}

export async function POST(request) {
  try {
    const body = await request.json()
    const options = {
      script: body?.script,
      audioUrl: body?.audioUrl,
      backgroundUrl: body?.backgroundUrl,
      musicUrl: body?.musicUrl,
      captionStyle: body?.captionStyle,
    }

    // Async mode returns renderId immediately so the client can poll real status
    if (body?.async) {
      const started = await startVideoRender(options)
      return Response.json({ success: true, ...started })
    }

    const result = await mergeVideoAndWait(options)
    return Response.json({ success: true, ...result })
  } catch (error) {
    console.error('Video merge error:', error)
    return Response.json(
      {
        error: error.message || 'Failed to render video',
        code: error.code || null,
      },
      { status: error.status || 500 }
    )
  }
}
