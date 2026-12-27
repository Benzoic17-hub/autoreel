'use client'
import { useState, useEffect, Suspense } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import StudioShell from '../../components/StudioShell'
import { getLastPreview } from '../../lib/clientDevice'
import { getCaptionById, getVoiceById } from '../../lib/constants'
import {
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  FilmIcon,
  PlusCircleIcon,
  SparklesIcon,
} from '../../components/Icons'

function PreviewContent() {
  const params = useSearchParams()

  const idParam = params.get('id')
  const topicParam = params.get('topic')
  const videoUrlParam = params.get('videoUrl')
  const scriptParam = params.get('script')
  const audioUrlParam = params.get('audioUrl')
  const remainingParam = params.get('remaining')
  const unlimitedParam = params.get('unlimited') === 'true'

  const [video, setVideo] = useState(null)
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState(false)
  const [downloading, setDownloading] = useState(false)

  useEffect(() => {
    let active = true

    async function loadVideo() {
      const cached = getLastPreview()

      // 1. Try loading full record from API if numeric id is provided
      if (idParam && /^\d+$/.test(idParam)) {
        try {
          const res = await fetch(`/api/videos?id=${encodeURIComponent(idParam)}`)
          if (res.ok) {
            const data = await res.json()
            if (active && data.video) {
              setVideo({
                ...data.video,
                remaining:
                  remainingParam !== null
                    ? Number(remainingParam)
                    : cached?.remaining,
                unlimited: unlimitedParam || cached?.unlimited,
              })
              setLoading(false)
              return
            }
          }
        } catch {
          // Fall back to query/cache
        }
      }

      // 2. Fallback to query params merged with sessionStorage cache
      const resolvedUrl = videoUrlParam || cached?.videoUrl || ''
      if (active) {
        if (resolvedUrl) {
          setVideo({
            topic: topicParam || cached?.topic || 'Untitled Reel',
            videoUrl: resolvedUrl,
            script: scriptParam || cached?.script || '',
            audioUrl: audioUrlParam || cached?.audioUrl || '',
            captionStyle: cached?.captionStyle || 'bold',
            voiceId: cached?.voiceId || '',
            remaining:
              remainingParam !== null
                ? Number(remainingParam)
                : typeof cached?.remaining === 'number'
                ? cached.remaining
                : null,
            unlimited: unlimitedParam || Boolean(cached?.unlimited),
          })
        } else {
          setVideo(null)
        }
        setLoading(false)
      }
    }

    loadVideo()
    return () => {
      active = false
    }
  }, [
    idParam,
    topicParam,
    videoUrlParam,
    scriptParam,
    audioUrlParam,
    remainingParam,
    unlimitedParam,
  ])

  const handleDownload = async () => {
    if (!video?.videoUrl) return
    const safeSlug = String(video.topic || 'video')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 40)
    const fileName = `autoreel-${safeSlug || 'video'}.mp4`

    setDownloading(true)
    try {
      const res = await fetch(video.videoUrl)
      if (!res.ok) throw new Error('Direct download fallback')
      const blob = await res.blob()
      const objectUrl = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = objectUrl
      a.download = fileName
      document.body.appendChild(a)
      a.click()
      a.remove()
      setTimeout(() => URL.revokeObjectURL(objectUrl), 1500)
    } catch {
      // Cross-origin fallback
      const a = document.createElement('a')
      a.href = video.videoUrl
      a.download = fileName
      a.target = '_blank'
      a.rel = 'noopener noreferrer'
      a.click()
    } finally {
      setDownloading(false)
    }
  }

  const handleCopyScript = async () => {
    if (!video?.script) return
    try {
      await navigator.clipboard.writeText(video.script)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Ignore clipboard failure
    }
  }

  const remainingNumber =
    typeof video?.remaining === 'number' && !Number.isNaN(video.remaining)
      ? video.remaining
      : null

  const wordCount = video?.script
    ? video.script.trim().split(/\s+/).filter(Boolean).length
    : 0

  return (
    <StudioShell
      breadcrumb="Studio › Export Preview"
      title={video ? 'Your Video Is Ready' : 'Video Preview'}
      headerAction={
        <Link
          href="/create"
          className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 hover:bg-violet-700 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white shadow-sm transition-colors"
        >
          <PlusCircleIcon className="w-4 h-4" />
          New Reel
        </Link>
      }
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {loading ? (
          <div className="rounded-3xl bg-white border border-slate-200 p-12 text-center text-sm text-slate-500">
            Loading video preview...
          </div>
        ) : !video ? (
          <div className="rounded-3xl bg-white border border-slate-200 p-10 sm:p-14 text-center shadow-soft">
            <div className="w-14 h-14 rounded-2xl bg-violet-50 text-violet-600 flex items-center justify-center mx-auto mb-4">
              <FilmIcon className="w-7 h-7" />
            </div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">
              No video selected
            </h2>
            <p className="text-sm text-slate-500 max-w-sm mx-auto mb-6">
              Generate a new reel in the Studio or open a previously rendered
              video from your library.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/create"
                className="inline-flex items-center gap-2 rounded-xl bg-violet-600 hover:bg-violet-700 px-5 py-3 text-sm font-bold text-white shadow-sm"
              >
                <SparklesIcon className="w-4 h-4" />
                Create a Video
              </Link>
              <Link
                href="/videos"
                className="inline-flex items-center gap-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700"
              >
                Open My Videos
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-fade-up">
            {/* Left: 9:16 Cinema Video Player */}
            <div className="lg:col-span-5 flex flex-col items-center">
              <div className="w-full max-w-[330px] rounded-[28px] bg-slate-950 p-2.5 shadow-2xl ring-1 ring-slate-900/15">
                <div className="aspect-[9/16] rounded-[20px] overflow-hidden bg-black">
                  <video
                    src={video.videoUrl}
                    controls
                    playsInline
                    autoPlay
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs">
                <span className="rounded-full bg-white border border-slate-200 px-3 py-1 font-medium text-slate-600">
                  9:16 MP4
                </span>
                <span className="rounded-full bg-white border border-slate-200 px-3 py-1 font-medium text-slate-600">
                  {getCaptionById(video.captionStyle).label}
                </span>
                {video.voiceId && (
                  <span className="rounded-full bg-white border border-slate-200 px-3 py-1 font-medium text-slate-600">
                    Voice: {getVoiceById(video.voiceId).name}
                  </span>
                )}
              </div>
            </div>

            {/* Right: Export Actions & Script */}
            <div className="lg:col-span-7 space-y-5">
              <div className="rounded-2xl bg-white border border-slate-200/90 p-6 shadow-soft space-y-5">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-700 mb-3">
                    <CheckIcon className="w-3.5 h-3.5" />
                    Render Complete
                  </span>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                    {video.topic}
                  </h2>
                </div>

                {/* Primary Export Actions */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={handleDownload}
                    disabled={downloading}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 disabled:opacity-60 px-5 py-3.5 text-sm font-bold text-white shadow-brand transition-all"
                  >
                    <DownloadIcon className="w-4 h-4" />
                    {downloading ? 'Preparing MP4...' : 'Download MP4'}
                  </button>

                  {video.script ? (
                    <button
                      type="button"
                      onClick={handleCopyScript}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 px-5 py-3.5 text-sm font-semibold text-slate-700 transition-colors"
                    >
                      {copied ? (
                        <>
                          <CheckIcon className="w-4 h-4 text-emerald-600" />
                          <span className="text-emerald-700">Script Copied</span>
                        </>
                      ) : (
                        <>
                          <CopyIcon className="w-4 h-4" />
                          Copy Script
                        </>
                      )}
                    </button>
                  ) : null}
                </div>

                {/* Script Box */}
                {video.script && (
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Narration Script
                      </span>
                      <span className="text-xs text-slate-400">
                        {wordCount} words
                      </span>
                    </div>
                    <div className="rounded-xl bg-slate-50 border border-slate-200/80 border-l-4 border-l-violet-600 p-4">
                      <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                        {video.script}
                      </p>
                    </div>
                  </div>
                )}

                {/* Isolated Voiceover Audio Player */}
                {video.audioUrl && (
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                      Isolated Voiceover Track
                    </div>
                    <audio
                      src={video.audioUrl}
                      controls
                      className="w-full h-10"
                    />
                  </div>
                )}

                {/* Secondary Navigation */}
                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  <Link
                    href="/create"
                    className="text-sm font-semibold text-violet-600 hover:text-violet-800"
                  >
                    + Create another reel
                  </Link>
                  <Link
                    href="/videos"
                    className="text-sm font-medium text-slate-500 hover:text-slate-800"
                  >
                    View all in My Videos →
                  </Link>
                </div>
              </div>

              {/* Remaining Quota Notice */}
              {(video.unlimited || remainingNumber !== null) && (
                <div
                  className={`rounded-2xl border px-4 py-3 text-center text-sm font-semibold ${
                    video.unlimited || remainingNumber > 0
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : 'bg-amber-50 border-amber-200 text-amber-800'
                  }`}
                >
                  {video.unlimited
                    ? 'Unlimited renders enabled on this workspace'
                    : remainingNumber > 0
                    ? `${remainingNumber} free video${
                        remainingNumber === 1 ? '' : 's'
                      } remaining today`
                    : 'Daily free limit reached — resets at 00:00 UTC'}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </StudioShell>
  )
}

export default function PreviewPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 flex items-center justify-center text-sm text-slate-500">
          Loading preview...
        </div>
      }
    >
      <PreviewContent />
    </Suspense>
  )
}
