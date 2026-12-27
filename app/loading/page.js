'use client'
import { useState, useEffect, useRef, Suspense } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { saveLocalVideo } from '../../lib/clientDevice'
import {
  getCaptionById,
  getMusicByUrl,
  getStyleByUrl,
  getVoiceById,
} from '../../lib/constants'
import {
  AlertCircleIcon,
  ArrowLeftIcon,
  BrandMark,
  CheckIcon,
  RefreshIcon,
  SettingsIcon,
  SparklesIcon,
} from '../../components/Icons'

const PIPELINE_STEPS = [
  { id: 'quota', label: 'Checking daily quota' },
  { id: 'script', label: 'Writing viral script with AI' },
  { id: 'voice', label: 'Synthesizing studio voiceover' },
  { id: 'render', label: 'Rendering 9:16 video with captions & music' },
]

const RENDER_STATUS_LABELS = {
  queued: 'Queued on render worker...',
  fetching: 'Fetching footage, voiceover & music...',
  rendering: 'Compositing 9:16 frames and timed captions...',
  saving: 'Finalizing MP4 export...',
  done: 'Render complete!',
}

function LoadingContent() {
  const router = useRouter()
  const params = useSearchParams()

  const topic = params.get('topic') || ''
  const deviceId = params.get('deviceId') || 'anonymous'
  const backgroundUrl = params.get('backgroundUrl') || ''
  const musicUrl = params.get('musicUrl') || 'none'
  const captionStyle = params.get('captionStyle') || 'bold'
  const voiceId = params.get('voiceId') || ''

  const [activeStage, setActiveStage] = useState(0)
  const [renderSubStatus, setRenderSubStatus] = useState('')
  const [generatedScript, setGeneratedScript] = useState('')
  const [error, setError] = useState(null)
  const [runCount, setRunCount] = useState(0)

  const abortRef = useRef(null)

  const styleMeta = getStyleByUrl(backgroundUrl)
  const voiceMeta = getVoiceById(voiceId)
  const musicMeta = getMusicByUrl(musicUrl)
  const captionMeta = getCaptionById(captionStyle)

  useEffect(() => {
    if (!topic) return

    const controller = new AbortController()
    abortRef.current = controller
    const signal = controller.signal

    async function runPipeline() {
      setError(null)
      setActiveStage(0)
      setRenderSubStatus('')
      setGeneratedScript('')

      try {
        // Stage 1: Verify quota
        const usageRes = await fetch('/api/usage/check', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ deviceId }),
          signal,
        })
        const usageData = await usageRes.json()
        if (usageRes.ok && usageData.canGenerate === false) {
          const err = new Error(
            `Daily limit reached (${usageData.limit} free videos per day). Come back tomorrow!`
          )
          err.code = 'QUOTA_EXCEEDED'
          throw err
        }

        // Stage 2: Generate script
        setActiveStage(1)
        const scriptRes = await fetch('/api/generate-script', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ topic }),
          signal,
        })
        const scriptData = await scriptRes.json()
        if (!scriptRes.ok) {
          const err = new Error(scriptData.error || 'Failed to generate script')
          err.code = scriptData.code
          throw err
        }
        const script = scriptData.script
        setGeneratedScript(script)

        // Stage 3: Generate voiceover
        setActiveStage(2)
        const voiceRes = await fetch('/api/generate-voice', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ script, voiceId: voiceMeta.id }),
          signal,
        })
        const voiceData = await voiceRes.json()
        if (!voiceRes.ok) {
          const err = new Error(voiceData.error || 'Failed to generate voiceover')
          err.code = voiceData.code
          throw err
        }
        const audioUrl = voiceData.audioUrl

        // Stage 4: Submit async Shotstack render & poll live status
        setActiveStage(3)
        setRenderSubStatus(RENDER_STATUS_LABELS.queued)

        const startRes = await fetch('/api/merge-video', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            async: true,
            script,
            audioUrl,
            backgroundUrl: styleMeta.url,
            musicUrl: musicMeta.url,
            captionStyle: captionMeta.id,
          }),
          signal,
        })
        const startData = await startRes.json()
        if (!startRes.ok) {
          const err = new Error(startData.error || 'Failed to start video render')
          err.code = startData.code
          throw err
        }

        const renderId = startData.renderId
        let videoUrl = null

        for (let attempt = 0; attempt < 90; attempt++) {
          if (signal.aborted) return
          await new Promise((r) => setTimeout(r, 2000))
          if (signal.aborted) return

          const statusRes = await fetch(
            `/api/merge-video?renderId=${encodeURIComponent(renderId)}`,
            { signal, cache: 'no-store' }
          )
          const statusData = await statusRes.json()
          if (!statusRes.ok) {
            throw new Error(statusData.error || 'Failed checking render status')
          }

          if (statusData.status && RENDER_STATUS_LABELS[statusData.status]) {
            setRenderSubStatus(RENDER_STATUS_LABELS[statusData.status])
          }

          if (statusData.status === 'done' && statusData.videoUrl) {
            videoUrl = statusData.videoUrl
            break
          }
          if (statusData.status === 'failed') {
            throw new Error(statusData.error || 'Shotstack video rendering failed.')
          }
        }

        if (!videoUrl) {
          throw new Error('Video rendering timed out after 3 minutes. Please try again.')
        }

        // Record video & update quota
        let savedRecord = { id: null, remaining: usageData?.remaining ?? 1 }
        try {
          const saveRes = await fetch('/api/videos', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              deviceId,
              topic,
              script,
              videoUrl,
              audioUrl,
              captionStyle: captionMeta.id,
              voiceId: voiceMeta.id,
              backgroundUrl: styleMeta.url,
              musicUrl: musicMeta.url,
            }),
            signal,
          })
          if (saveRes.ok) {
            savedRecord = await saveRes.json()
          }
        } catch {
          // Non-fatal if DB record fails
        }

        const finalVideo = {
          id: savedRecord.id || `local_${Date.now()}`,
          topic,
          script,
          videoUrl,
          audioUrl,
          captionStyle: captionMeta.id,
          voiceId: voiceMeta.id,
          backgroundUrl: styleMeta.url,
          musicUrl: musicMeta.url,
          remaining: savedRecord.remaining,
          unlimited: savedRecord.unlimited,
          createdAt: savedRecord.createdAt || new Date().toISOString(),
        }

        saveLocalVideo(finalVideo)
        setActiveStage(4)

        const nextParams = new URLSearchParams()
        if (savedRecord.id) {
          nextParams.set('id', String(savedRecord.id))
        }
        nextParams.set('topic', topic)
        nextParams.set('videoUrl', videoUrl)
        if (typeof savedRecord.remaining === 'number') {
          nextParams.set('remaining', String(savedRecord.remaining))
        }
        if (savedRecord.unlimited) {
          nextParams.set('unlimited', 'true')
        }

        router.replace(`/preview?${nextParams.toString()}`)
      } catch (err) {
        if (signal.aborted) return
        setError({
          message: err.message || 'Something went wrong while generating your video.',
          code: err.code || null,
        })
      }
    }

    runPipeline()
    return () => controller.abort()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topic, runCount])

  if (!topic) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-3xl bg-white border border-slate-200 p-8 text-center shadow-soft">
          <div className="w-12 h-12 rounded-2xl bg-violet-50 text-violet-600 flex items-center justify-center mx-auto mb-4">
            <SparklesIcon className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold text-slate-900 mb-2">
            No render job active
          </h1>
          <p className="text-sm text-slate-500 mb-6">
            Start in the Studio to choose your niche, voice, music, and captions.
          </p>
          <Link
            href="/create"
            className="inline-flex items-center gap-2 rounded-xl bg-violet-600 hover:bg-violet-700 px-5 py-3 text-sm font-bold text-white transition-colors"
          >
            Go to Studio
          </Link>
        </div>
      </div>
    )
  }

  const needsSetup =
    error?.code === 'MISSING_API_KEY' ||
    error?.code === 'DATABASE_NOT_CONFIGURED' ||
    /api key|settings|database_url/i.test(error?.message || '')

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Minimal Studio Top Bar */}
      <header className="bg-white border-b border-slate-200/80 px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <BrandMark className="w-8 h-8" />
          <span className="text-base font-extrabold tracking-tight text-slate-900">
            Auto<span className="text-violet-600">Reel</span>
          </span>
        </Link>
        <Link
          href="/create"
          className="text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors"
        >
          Cancel & return to Studio
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-xl space-y-5 animate-fade-up">
          {/* Primary Card */}
          <div className="rounded-3xl bg-white border border-slate-200/90 p-6 sm:p-8 shadow-soft">
            {!error ? (
              <>
                <div className="flex items-center gap-4 mb-6">
                  <div className="relative w-12 h-12 flex-shrink-0">
                    <div className="w-12 h-12 rounded-full border-[3px] border-violet-100 border-t-violet-600 animate-spin" />
                    <div className="absolute inset-0 flex items-center justify-center text-violet-600">
                      <SparklesIcon className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="min-w-0">
                    <h1 className="text-lg sm:text-xl font-extrabold text-slate-900">
                      Creating your faceless reel
                    </h1>
                    <p className="text-xs sm:text-sm text-slate-500 truncate">
                      Topic: <span className="font-semibold text-slate-700">{topic}</span>
                    </p>
                  </div>
                </div>

                {/* Live Multi-Stage Progress List */}
                <div className="space-y-3 mb-6">
                  {PIPELINE_STEPS.map((stage, idx) => {
                    const isDone = activeStage > idx
                    const isCurrent = activeStage === idx

                    return (
                      <div
                        key={stage.id}
                        className={`rounded-2xl border px-4 py-3.5 flex items-center gap-3.5 transition-all ${
                          isCurrent
                            ? 'bg-violet-50/70 border-violet-300'
                            : isDone
                            ? 'bg-emerald-50/50 border-emerald-200/80'
                            : 'bg-slate-50/60 border-slate-200/60 opacity-60'
                        }`}
                      >
                        <div
                          className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold ${
                            isDone
                              ? 'bg-emerald-500 text-white'
                              : isCurrent
                              ? 'bg-violet-600 text-white'
                              : 'bg-slate-200 text-slate-500'
                          }`}
                        >
                          {isDone ? (
                            <CheckIcon className="w-3.5 h-3.5" />
                          ) : isCurrent ? (
                            <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                          ) : (
                            idx + 1
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div
                            className={`text-sm font-semibold ${
                              isCurrent
                                ? 'text-violet-900'
                                : isDone
                                ? 'text-emerald-900'
                                : 'text-slate-500'
                            }`}
                          >
                            {stage.label}
                          </div>
                          {stage.id === 'render' && isCurrent && renderSubStatus && (
                            <div className="text-xs text-violet-700 mt-0.5">
                              {renderSubStatus}
                            </div>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>

                {/* Metadata summary pills */}
                <div className="flex flex-wrap gap-2 text-xs text-slate-600">
                  <span className="rounded-full bg-slate-100 px-3 py-1 font-medium">
                    {styleMeta.emoji} {styleMeta.label}
                  </span>
                  <span className="rounded-full bg-slate-100 px-3 py-1 font-medium">
                    🎙️ {voiceMeta.name}
                  </span>
                  <span className="rounded-full bg-slate-100 px-3 py-1 font-medium">
                    {musicMeta.emoji} {musicMeta.label}
                  </span>
                  <span className="rounded-full bg-slate-100 px-3 py-1 font-medium">
                    ✍️ {captionMeta.label}
                  </span>
                </div>
              </>
            ) : (
              /* Clear, Actionable Error State */
              <div className="text-center py-2">
                <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-4">
                  <AlertCircleIcon className="w-6 h-6" />
                </div>
                <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 mb-2">
                  Generation paused at step {activeStage + 1}
                </h1>
                <p className="text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-4 py-3 mb-6 text-left leading-relaxed">
                  {error.message}
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5">
                  {needsSetup && (
                    <Link
                      href="/settings"
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 hover:bg-violet-700 px-5 py-3 text-sm font-bold text-white shadow-sm transition-colors"
                    >
                      <SettingsIcon className="w-4 h-4" />
                      Configure API Keys
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => setRunCount((c) => c + 1)}
                    className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition-colors ${
                      needsSetup
                        ? 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                        : 'bg-violet-600 hover:bg-violet-700 text-white shadow-sm'
                    }`}
                  >
                    <RefreshIcon className="w-4 h-4" />
                    Try Again
                  </button>
                  <Link
                    href="/create"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition-colors"
                  >
                    <ArrowLeftIcon className="w-4 h-4" />
                    Back to Studio
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Live Script Preview Card — appears as soon as Stage 2 succeeds! */}
          {generatedScript && !error && (
            <div className="rounded-2xl bg-slate-900 text-slate-100 p-5 shadow-lg animate-fade-up">
              <div className="text-[11px] font-bold uppercase tracking-wider text-violet-300 mb-2">
                Generated Script Preview
              </div>
              <p className="text-sm leading-relaxed text-slate-200">
                {generatedScript}
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

export default function LoadingPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 flex items-center justify-center text-sm text-slate-500">
          Preparing render pipeline...
        </div>
      }
    >
      <LoadingContent />
    </Suspense>
  )
}
