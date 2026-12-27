import { getSettingsStatus } from '../../../../lib/db'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const status = await getSettingsStatus()
    return Response.json({ success: true, ...status })
  } catch (error) {
    console.error('Settings get error:', error)
    return Response.json(
      { error: 'Failed to load settings status' },
      { status: 500 }
    )
  }
}
