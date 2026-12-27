import { getDailyUsage } from '../../../../lib/db'

export async function POST(request) {
  try {
    const body = await request.json()
    const deviceId = typeof body?.deviceId === 'string' ? body.deviceId.trim() : ''
    if (!deviceId) {
      return Response.json({ error: 'Device ID is required.' }, { status: 400 })
    }

    const usage = await getDailyUsage(deviceId)
    return Response.json({ success: true, ...usage })
  } catch (error) {
    console.error('Usage check error:', error)
    return Response.json(
      { error: 'Failed to check usage quota.' },
      { status: 500 }
    )
  }
}
