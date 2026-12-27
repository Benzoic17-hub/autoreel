import { neon } from '@neondatabase/serverless'

export function isDatabaseConfigured() {
  return Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.trim())
}

const sql = isDatabaseConfigured()
  ? neon(process.env.DATABASE_URL)
  : () => {
      const err = new Error('DATABASE_URL is not configured')
      err.code = 'DATABASE_NOT_CONFIGURED'
      throw err
    }

export default sql
