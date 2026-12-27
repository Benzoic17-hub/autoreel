'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import StudioShell from '../../components/StudioShell'
import {
  AlertCircleIcon,
  CheckIcon,
  ExternalLinkIcon,
  EyeIcon,
  EyeOffIcon,
  KeyIcon,
  ShieldCheckIcon,
} from '../../components/Icons'

const KEY_FIELDS = [
  {
    field: 'openaiKey',
    envKey: 'OPENAI_API_KEY',
    label: 'OpenAI API Key',
    desc: 'Generates punchy 20–30 second viral scripts (gpt-4o-mini by default)',
    placeholder: 'sk-proj-...',
    docsUrl: 'https://platform.openai.com/api-keys',
    docsLabel: 'OpenAI Platform',
  },
  {
    field: 'elevenLabsKey',
    envKey: 'ELEVENLABS_API_KEY',
    label: 'ElevenLabs API Key',
    desc: 'Synthesizes realistic AI voiceover narration across 5 studio voices',
    placeholder: 'sk_...',
    docsUrl: 'https://elevenlabs.io/app/settings/api-keys',
    docsLabel: 'ElevenLabs Console',
  },
  {
    field: 'shotstackKey',
    envKey: 'SHOTSTACK_API_KEY',
    label: 'Shotstack API Key',
    desc: 'Renders 9:16 vertical MP4s with timed captions, footage, and music',
    placeholder: 'Enter Shotstack sandbox or production key',
    docsUrl: 'https://dashboard.shotstack.io/register',
    docsLabel: 'Shotstack Dashboard',
  },
]

export default function SettingsPage() {
  const [form, setForm] = useState({
    openaiKey: '',
    elevenLabsKey: '',
    shotstackKey: '',
  })
  const [visible, setVisible] = useState({
    openaiKey: false,
    elevenLabsKey: false,
    shotstackKey: false,
  })
  const [status, setStatus] = useState(null)
  const [loadingStatus, setLoadingStatus] = useState(true)
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState(null)

  const loadStatus = async () => {
    try {
      const res = await fetch('/api/settings/get', { cache: 'no-store' })
      const data = await res.json()
      if (data.success) setStatus(data)
    } catch {
      // Ignore
    } finally {
      setLoadingStatus(false)
    }
  }

  useEffect(() => {
    loadStatus()
  }, [])

  const handleSave = async (e) => {
    e.preventDefault()
    if (
      !form.openaiKey.trim() &&
      !form.elevenLabsKey.trim() &&
      !form.shotstackKey.trim()
    ) {
      setFeedback({
        type: 'error',
        text: 'Enter at least one API key to save.',
      })
      return
    }

    setSaving(true)
    setFeedback(null)

    try {
      const res = await fetch('/api/settings/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          openaiKey: form.openaiKey.trim(),
          elevenLabsKey: form.elevenLabsKey.trim(),
          shotstackKey: form.shotstackKey.trim(),
        }),
      })
      const data = await res.json()

      if (res.ok && data.success) {
        setStatus(data)
        setForm({ openaiKey: '', elevenLabsKey: '', shotstackKey: '' })
        setFeedback({
          type: 'success',
          text: data.message || 'API keys saved securely.',
        })
      } else {
        setFeedback({
          type: 'error',
          text: data.error || 'Failed to save API keys.',
        })
      }
    } catch {
      setFeedback({
        type: 'error',
        text: 'Network error while saving settings.',
      })
    } finally {
      setSaving(false)
    }
  }

  const renderStatusPill = (info) => {
    if (!info || !info.configured) {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700">
          Not configured
        </span>
      )
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
        <CheckIcon className="w-3 h-3" />
        {info.source === 'env' ? 'Set via .env' : 'Saved in DB'}
        {info.masked ? ` (${info.masked})` : ''}
      </span>
    )
  }

  return (
    <StudioShell
      breadcrumb="Studio › Configuration"
      title="API Settings"
      headerAction={
        status?.ready ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-700">
            <CheckIcon className="w-3.5 h-3.5" />
            Ready to Render
          </span>
        ) : null
      }
    >
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Database & Environment Overview Card */}
        <div className="rounded-2xl bg-white border border-slate-200/90 p-5 shadow-soft">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center flex-shrink-0">
                <ShieldCheckIcon className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Backend Infrastructure Status
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Neon PostgreSQL stores audio files for Shotstack, daily quota
                  tracking, and encrypted-at-rest DB keys.
                </p>
              </div>
            </div>
            <div className="flex-shrink-0">
              {loadingStatus ? (
                <span className="text-xs text-slate-400">Checking...</span>
              ) : status?.databaseConfigured ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-700">
                  <CheckIcon className="w-3.5 h-3.5" />
                  Database Connected
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 border border-rose-200 px-3 py-1 text-xs font-semibold text-rose-700">
                  <AlertCircleIcon className="w-3.5 h-3.5" />
                  DATABASE_URL Missing
                </span>
              )}
            </div>
          </div>

          {!loadingStatus && status && (
            <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap gap-3 text-xs text-slate-600">
              <span className="rounded-lg bg-slate-50 border border-slate-200/80 px-2.5 py-1">
                OpenAI Model:{' '}
                <strong className="text-slate-800">{status.openaiModel}</strong>
              </span>
              <span className="rounded-lg bg-slate-50 border border-slate-200/80 px-2.5 py-1">
                Shotstack Env:{' '}
                <strong className="text-slate-800">
                  {status.shotstackEnv === 'v1' ? 'Production (v1)' : 'Sandbox (stage)'}
                </strong>
              </span>
            </div>
          )}
        </div>

        {/* Missing DATABASE_URL Warning */}
        {!loadingStatus && status && !status.databaseConfigured && (
          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 flex items-start gap-3 text-xs text-amber-900 leading-relaxed">
            <AlertCircleIcon className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold mb-1">
                Add <code className="font-mono bg-amber-100 px-1 rounded">DATABASE_URL</code> to{' '}
                <code className="font-mono bg-amber-100 px-1 rounded">.env.local</code>
              </p>
              <p>
                Without a Neon PostgreSQL connection string, keys cannot be
                persisted via this form. Copy <code className="font-mono">.env.example</code>{' '}
                to <code className="font-mono">.env.local</code> and restart the
                dev server, or configure all API keys directly in{' '}
                <code className="font-mono">.env.local</code>.
              </p>
            </div>
          </div>
        )}

        {/* API Key Update Form */}
        <form
          onSubmit={handleSave}
          className="rounded-2xl bg-white border border-slate-200/90 p-6 shadow-soft space-y-6"
        >
          <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
            <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
              <KeyIcon className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Provider API Keys
              </h2>
              <p className="text-xs text-slate-500">
                Update one or all keys below. Saved keys are masked and never
                sent back to the browser in plaintext.
              </p>
            </div>
          </div>

          <div className="space-y-5">
            {KEY_FIELDS.map((item) => {
              const info = status?.keys?.[item.envKey]
              const isShown = visible[item.field]
              return (
                <div key={item.field} className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor={item.field}
                      className="text-sm font-bold text-slate-900"
                    >
                      {item.label}
                    </label>
                    {renderStatusPill(info)}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                    <span>{item.desc}</span>
                    <a
                      href={item.docsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-violet-600 hover:text-violet-800 font-medium"
                    >
                      {item.docsLabel}
                      <ExternalLinkIcon className="w-3 h-3" />
                    </a>
                  </div>

                  <div className="relative mt-1.5">
                    <input
                      id={item.field}
                      type={isShown ? 'text' : 'password'}
                      autoComplete="off"
                      value={form[item.field]}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          [item.field]: e.target.value,
                        }))
                      }
                      placeholder={
                        info?.configured
                          ? 'Leave blank to keep existing key, or paste new key...'
                          : item.placeholder
                      }
                      className="w-full rounded-xl bg-slate-50 focus:bg-white border border-slate-200 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 pl-4 pr-11 py-3 text-sm font-mono text-slate-900 placeholder:font-sans placeholder:text-slate-400 outline-none transition-all"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setVisible((prev) => ({
                          ...prev,
                          [item.field]: !prev[item.field],
                        }))
                      }
                      aria-label={isShown ? 'Hide key' : 'Show key'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors"
                    >
                      {isShown ? (
                        <EyeOffIcon className="w-4 h-4" />
                      ) : (
                        <EyeIcon className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>

          {feedback && (
            <div
              className={`rounded-xl px-4 py-3 text-sm flex items-center gap-2.5 border ${
                feedback.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-rose-50 border-rose-200 text-rose-700'
              }`}
            >
              {feedback.type === 'success' ? (
                <CheckIcon className="w-4 h-4 flex-shrink-0" />
              ) : (
                <AlertCircleIcon className="w-4 h-4 flex-shrink-0" />
              )}
              <span>{feedback.text}</span>
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
            <p className="text-xs text-slate-400">
              Note: Environment variables in <code className="font-mono">.env.local</code>{' '}
              always take precedence over DB values.
            </p>
            <div className="flex items-center gap-2.5 w-full sm:w-auto">
              <Link
                href="/create"
                className="flex-1 sm:flex-initial text-center rounded-xl border border-slate-200 hover:bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 transition-colors"
              >
                Back to Studio
              </Link>
              <button
                type="submit"
                disabled={saving}
                className="flex-1 sm:flex-initial rounded-xl bg-violet-600 hover:bg-violet-700 disabled:opacity-50 px-6 py-3 text-sm font-bold text-white shadow-sm transition-colors"
              >
                {saving ? 'Saving...' : 'Save API Keys'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </StudioShell>
  )
}
