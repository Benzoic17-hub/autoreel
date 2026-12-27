import sql, { isDatabaseConfigured } from '../app/api/utils/sql.js'
import { initDB } from '../app/api/utils/initDB.js'
import { DAILY_VIDEO_LIMIT } from './constants.js'

export const ALLOWED_SETTING_KEYS = [
  'OPENAI_API_KEY',
  'ELEVENLABS_API_KEY',
  'SHOTSTACK_API_KEY',
]

export function maskSecret(value) {
  if (!value || typeof value !== 'string') return null
  const trimmed = value.trim()
  if (trimmed.length <= 8) return '••••••••'
  return `${trimmed.slice(0, 4)}••••••${trimmed.slice(-4)}`
}

export function getUtcDayStartIso() {
  const now = new Date()
  return new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 0, 0, 0, 0)
  ).toISOString()
}

export function isUnlimitedDevice(deviceId) {
  if (process.env.UNLIMITED_MODE === 'true') return true
  const owners = (process.env.OWNER_DEVICE_IDS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
  return Boolean(deviceId && owners.includes(deviceId))
}

export async function getApiKey(settingKey) {
  const envVal = process.env[settingKey]
  if (envVal && envVal.trim()) return envVal.trim()

  if (!isDatabaseConfigured()) return null

  try {
    await initDB()
    const rows = await sql`
      SELECT setting_value FROM app_settings
      WHERE setting_key = ${settingKey}
      LIMIT 1
    `
    if (rows.length > 0 && rows[0].setting_value) {
      return rows[0].setting_value.trim()
    }
  } catch (err) {
    console.error(`Failed reading setting ${settingKey}:`, err.message)
  }

  return null
}

export async function getSettingsStatus() {
  const dbConfigured = isDatabaseConfigured()
  let dbMap = {}

  if (dbConfigured) {
    try {
      await initDB()
      const rows = await sql`
        SELECT setting_key, setting_value, updated_at
        FROM app_settings
        WHERE setting_key IN ('OPENAI_API_KEY', 'ELEVENLABS_API_KEY', 'SHOTSTACK_API_KEY')
      `
      for (const row of rows) {
        dbMap[row.setting_key] = {
          value: row.setting_value,
          updatedAt: row.updated_at,
        }
      }
    } catch (err) {
      console.error('Failed loading settings status:', err.message)
    }
  }

  const keys = {}
  for (const key of ALLOWED_SETTING_KEYS) {
    const envVal = process.env[key]?.trim()
    const dbEntry = dbMap[key]

    if (envVal) {
      keys[key] = {
        configured: true,
        source: 'env',
        masked: maskSecret(envVal),
        updatedAt: null,
      }
    } else if (dbEntry?.value) {
      keys[key] = {
        configured: true,
        source: 'database',
        masked: maskSecret(dbEntry.value),
        updatedAt: dbEntry.updatedAt,
      }
    } else {
      keys[key] = {
        configured: false,
        source: 'none',
        masked: null,
        updatedAt: null,
      }
    }
  }

  return {
    databaseConfigured: dbConfigured,
    shotstackEnv: process.env.SHOTSTACK_ENV === 'v1' ? 'v1' : 'stage',
    openaiModel: process.env.OPENAI_MODEL || 'gpt-4o-mini',
    keys,
    ready:
      dbConfigured &&
      keys.OPENAI_API_KEY.configured &&
      keys.ELEVENLABS_API_KEY.configured &&
      keys.SHOTSTACK_API_KEY.configured,
  }
}

export async function getDailyUsage(deviceId) {
  const unlimited = isUnlimitedDevice(deviceId)
  const dbConfigured = isDatabaseConfigured()

  if (!dbConfigured) {
    return {
      canGenerate: true,
      remaining: DAILY_VIDEO_LIMIT,
      used: 0,
      limit: DAILY_VIDEO_LIMIT,
      unlimited,
      databaseConfigured: false,
    }
  }

  await initDB()
  const dayStart = getUtcDayStartIso()
  const result = await sql`
    SELECT COUNT(*) AS count
    FROM video_usage
    WHERE device_id = ${deviceId} AND generated_at >= ${dayStart}
  `
  const used = parseInt(result[0]?.count || '0', 10)
  const remaining = unlimited ? DAILY_VIDEO_LIMIT : Math.max(0, DAILY_VIDEO_LIMIT - used)

  return {
    canGenerate: unlimited || used < DAILY_VIDEO_LIMIT,
    remaining,
    used,
    limit: DAILY_VIDEO_LIMIT,
    unlimited,
    databaseConfigured: true,
  }
}
