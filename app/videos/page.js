'use client'
import { useState, useEffect, useMemo } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import StudioShell from '../../components/StudioShell'
import {
  getLocalVideos,
  removeLocalVideo,
  saveLocalVideo,
  useDeviceId,
} from '../../lib/clientDevice'
import { getCaptionById } from '../../lib/constants'
import {
  ArrowRightIcon,
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  FilmIcon,
  PlusCircleIcon,
  TrashIcon,
} from '../../components/Icons'

function formatRelativeDate(isoString) {
  if (!isoString) return 'Just now'
  const date = new Date(isoString)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export default function VideosPage() {
  const router = useRouter()
  const deviceId = useDeviceId()
  const [videos, setVideos] = useState([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [copiedId, setCopiedId] = useState(null)

  useEffect(() => {
    if (!deviceId) return

    let active = true
    const localList = getLocalVideos()

    fetch(`/api/videos?deviceId=${encodeURIComponent(deviceId)}`)
      .then((r) => r.json())
      .then((data) => {
        if (!active) return
        const remoteList = Array.isArray(data.videos) ? data.videos : []
        const seen = new Set()
        const merged = []

        for (const item of [...remoteList, ...localList]) {
          const key = item.videoUrl || String(item.id)
          if (!key || seen.has(key)) continue
          seen.add(key)
          merged.push(item)
        }
        setVideos(merged)
      })
      .catch(() => {
        if (active) setVideos(localList)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [deviceId])

  const filteredVideos = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return videos
    return videos.filter(
      (v) =>
        v.topic?.toLowerCase().includes(q) ||
        v.script?.toLowerCase().includes(q)
    )
  }, [videos, query])

  const handleOpenPreview = (video) => {
    saveLocalVideo(video)
    const params = new URLSearchParams()
    if (video.id && !String(video.id).startsWith('local_')) {
      params.set('id', String(video.id))
    } else {
      params.set('topic', video.topic || '')
      params.set('videoUrl', video.videoUrl || '')
      if (video.script) params.set('script', video.script)
    }
    router.push(`/preview?${params.toString()}`)
  }

  const handleCopyScript = async (video) => {
    if (!video.script) return
    try {
      await navigator.clipboard.writeText(video.script)
      setCopiedId(video.id)
      setTimeout(() => setCopiedId(null), 2000)
    } catch {
      // Ignore clipboard failures
    }
  }

  const handleDelete = async (video) => {
    removeLocalVideo(video.id)
    removeLocalVideo(video.videoUrl)
    setVideos((prev) =>
      prev.filter((item) => item.id !== video.id && item.videoUrl !== video.videoUrl)
    )

    if (deviceId && typeof video.id === 'number') {
      fetch(
        `/api/videos?id=${video.id}&deviceId=${encodeURIComponent(deviceId)}`,
        { method: 'DELETE' }
      ).catch(() => {})
    }
  }

  return (
    <StudioShell
      breadcrumb="Studio › Library"
      title="My Videos"
      headerAction={
        <Link
          href="/create"
          className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 hover:bg-violet-700 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white shadow-sm transition-colors"
        >
          <PlusCircleIcon className="w-4 h-4" />
          New Video
        </Link>
      }
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Search Bar */}
        {videos.length > 0 && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search videos by topic or script..."
              className="w-full sm:max-w-sm rounded-xl bg-white border border-slate-200 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none"
            />
            <span className="text-xs font-medium text-slate-500">
              {filteredVideos.length} video{filteredVideos.length === 1 ? '' : 's'}
            </span>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="rounded-2xl bg-white border border-slate-200 p-4 animate-pulse space-y-3"
              >
                <div className="aspect-[9/12] rounded-xl bg-slate-100" />
                <div className="h-4 bg-slate-100 rounded w-3/4" />
                <div className="h-3 bg-slate-100 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : filteredVideos.length === 0 ? (
          <div className="rounded-3xl bg-white border border-slate-200/90 p-10 sm:p-14 text-center shadow-soft">
            <div className="w-14 h-14 rounded-2xl bg-violet-50 text-violet-600 flex items-center justify-center mx-auto mb-4">
              <FilmIcon className="w-7 h-7" />
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 mb-2">
              {videos.length === 0 ? 'No videos yet' : 'No matching videos'}
            </h2>
            <p className="text-sm text-slate-500 max-w-sm mx-auto mb-6">
              {videos.length === 0
                ? 'Your rendered faceless reels will appear here so you can replay, copy scripts, or download them anytime.'
                : 'Try adjusting your search query to find what you created.'}
            </p>
            {videos.length === 0 && (
              <Link
                href="/create"
                className="inline-flex items-center gap-2 rounded-xl bg-violet-600 hover:bg-violet-700 px-5 py-3 text-sm font-bold text-white shadow-sm transition-colors"
              >
                Create Your First Video
                <ArrowRightIcon className="w-4 h-4" />
              </Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredVideos.map((video) => {
              const captionPreset = getCaptionById(video.captionStyle)
              return (
                <article
                  key={video.id || video.videoUrl}
                  className="rounded-2xl bg-white border border-slate-200/90 overflow-hidden shadow-soft flex flex-col"
                >
                  <div className="relative bg-slate-950 aspect-[9/12] overflow-hidden">
                    {video.videoUrl ? (
                      <video
                        src={video.videoUrl}
                        controls
                        preload="metadata"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-500 text-xs">
                        Video unavailable
                      </div>
                    )}
                    <span className="absolute top-3 left-3 rounded-full bg-black/60 backdrop-blur-sm px-2.5 py-0.5 text-[11px] font-semibold text-white">
                      {captionPreset.label}
                    </span>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <div className="text-[11px] font-medium text-slate-400 mb-1">
                        {formatRelativeDate(video.createdAt)}
                      </div>
                      <h3 className="text-sm font-bold text-slate-900 line-clamp-1 mb-1">
                        {video.topic}
                      </h3>
                      {video.script && (
                        <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                          {video.script}
                        </p>
                      )}
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => handleOpenPreview(video)}
                        className="text-xs font-semibold text-violet-600 hover:text-violet-800"
                      >
                        Open Preview →
                      </button>

                      <div className="flex items-center gap-1">
                        {video.script && (
                          <button
                            type="button"
                            onClick={() => handleCopyScript(video)}
                            title="Copy script"
                            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                          >
                            {copiedId === video.id ? (
                              <CheckIcon className="w-4 h-4 text-emerald-600" />
                            ) : (
                              <CopyIcon className="w-4 h-4" />
                            )}
                          </button>
                        )}
                        {video.videoUrl && (
                          <a
                            href={video.videoUrl}
                            download={`autoreel-${video.id || 'video'}.mp4`}
                            target="_blank"
                            rel="noreferrer"
                            title="Download MP4"
                            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                          >
                            <DownloadIcon className="w-4 h-4" />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDelete(video)}
                          title="Delete from library"
                          className="p-1.5 rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>
    </StudioShell>
  )
}
