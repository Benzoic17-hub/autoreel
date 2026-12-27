import sql, { isDatabaseConfigured } from '../../utils/sql'
import { initDB } from '../../utils/initDB'
import { getSettingsStatus } from '../../../../lib/db'

export async function POST(request) {
  try {
    if (!isDatabaseConfigured()) {
      return Response.json(
        {
          error:
            'DATABASE_URL is not configured. Set DATABASE_URL in .env.local to save API keys in the database, or set API keys directly as environment variables.',
          code: 'DATABASE_NOT_CONFIGURED',
        },
        { status: 503 }
      )
    }

    const body = await request.json()
    const updates = [
      { key: 'OPENAI_API_KEY', value: body?.openaiKey },
      { key: 'ELEVENLABS_API_KEY', value: body?.elevenLabsKey },
      { key: 'SHOTSTACK_API_KEY', value: body?.shotstackKey },
    ]
      .map((item) => ({
        key: item.key,
        value: typeof item.value === 'string' ? item.value.trim() : '',
      }))
      .filter((item) => item.value.length > 0)

    if (updates.length === 0) {
      return Response.json(
        { error: 'Enter at least one API key to save.' },
        { status: 400 }
      )
    }

    await initDB()

    for (const item of updates) {
      await sql`
        INSERT INTO app_settings (setting_key, setting_value, updated_at)
        VALUES (${item.key}, ${item.value}, NOW())
        ON CONFLICT (setting_key)
        DO UPDATE SET setting_value = ${item.value}, updated_at = NOW()
      `
    }

    const status = await getSettingsStatus()
    return Response.json({
      success: true,
      message: `Saved ${updates.length} API key${updates.length === 1 ? '' : 's'} successfully.`,
      ...status,
    })
  } catch (error) {
    console.error('Settings update error:', error)
    return Response.json(
      { error: error.message || 'Failed to update settings' },
      { status: 500 }
    )
  }
}
