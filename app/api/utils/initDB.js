import sql, { isDatabaseConfigured } from './sql.js'

let initPromise = null

export async function initDB() {
  if (!isDatabaseConfigured()) {
    const err = new Error('DATABASE_URL is not configured. Add it to your .env.local file.')
    err.code = 'DATABASE_NOT_CONFIGURED'
    throw err
  }

  if (!initPromise) {
    initPromise = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS video_usage (
          id SERIAL PRIMARY KEY,
          device_id TEXT NOT NULL,
          topic TEXT NOT NULL,
          script TEXT,
          video_url TEXT,
          audio_url TEXT,
          caption_style TEXT DEFAULT 'bold',
          voice_id TEXT,
          background_url TEXT,
          music_url TEXT,
          generated_at TIMESTAMPTZ DEFAULT NOW()
        )
      `
      // Safely evolve pre-existing video_usage tables without breaking old deployments
      await sql`ALTER TABLE video_usage ADD COLUMN IF NOT EXISTS audio_url TEXT`
      await sql`ALTER TABLE video_usage ADD COLUMN IF NOT EXISTS caption_style TEXT DEFAULT 'bold'`
      await sql`ALTER TABLE video_usage ADD COLUMN IF NOT EXISTS voice_id TEXT`
      await sql`ALTER TABLE video_usage ADD COLUMN IF NOT EXISTS background_url TEXT`
      await sql`ALTER TABLE video_usage ADD COLUMN IF NOT EXISTS music_url TEXT`

      await sql`
        CREATE TABLE IF NOT EXISTS app_settings (
          setting_key TEXT PRIMARY KEY,
          setting_value TEXT NOT NULL,
          updated_at TIMESTAMPTZ DEFAULT NOW()
        )
      `
      await sql`
        CREATE TABLE IF NOT EXISTS audio_cache (
          id SERIAL PRIMARY KEY,
          audio_data TEXT NOT NULL,
          created_at TIMESTAMPTZ DEFAULT NOW()
        )
      `
    })().catch((err) => {
      initPromise = null
      throw err
    })
  }

  return initPromise
}
