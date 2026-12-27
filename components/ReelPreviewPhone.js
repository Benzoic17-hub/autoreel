'use client'
import { useState, useEffect } from 'react'
import { CAPTIONS, STYLES, VOICES, MUSIC } from '../lib/constants'
import { MicIcon, MusicIcon } from './Icons'

export default function ReelPreviewPhone({
  topic = 'Discipline beats motivation every single morning.',
  style = STYLES[0],
  caption = CAPTIONS[0],
  voice = VOICES[0],
  music = MUSIC[0],
  compact = false,
}) {
  const [videoFailed, setVideoFailed] = useState(false)

  useEffect(() => {
    setVideoFailed(false)
  }, [style?.url])

  // Break sample caption into a punchy 5-word display hook
  const displayCaption = (() => {
    const words = String(topic || 'Your viral hook appears here')
      .trim()
      .split(/\s+/)
    return words.length > 7 ? words.slice(0, 7).join(' ') + '...' : words.join(' ')
  })()

  return (
    <div className={`mx-auto ${compact ? 'w-[240px]' : 'w-[270px] sm:w-[290px]'}`}>
      <div className="rounded-[34px] bg-slate-950 p-2.5 shadow-2xl ring-1 ring-slate-900/15">
        {/* Screen */}
        <div
          className={`relative w-full aspect-[9/16] rounded-[26px] overflow-hidden bg-gradient-to-b ${
            style?.gradient || 'from-violet-700 via-slate-900 to-slate-950'
          }`}
        >
          {/* Background stock footage preview */}
          {style?.url && !videoFailed && (
            <video
              key={style.url}
              src={style.url}
              autoPlay
              loop
              muted
              playsInline
              onError={() => setVideoFailed(true)}
              className="absolute inset-0 w-full h-full object-cover opacity-85"
            />
          )}

          {/* Readability gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/20 to-black/75" />

          {/* Top pill notch + format badge */}
          <div className="relative z-10 flex items-center justify-between px-4 pt-3.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-black/45 backdrop-blur-md px-2.5 py-1 text-[10px] font-semibold text-white/90 border border-white/10">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              9:16 HD
            </span>
            <span className="rounded-full bg-black/45 backdrop-blur-md px-2 py-0.5 text-[10px] font-medium text-white/80 border border-white/10">
              Preview
            </span>
          </div>

          {/* Center live styled caption */}
          <div className="absolute inset-x-4 top-1/2 -translate-y-1/2 z-10 flex items-center justify-center text-center">
            <p
              key={`${caption?.id}-${displayCaption}`}
              className="animate-caption-pop leading-snug break-words max-w-[92%] text-[17px] sm:text-[19px]"
              style={caption?.previewStyle}
            >
              {displayCaption}
            </p>
          </div>

          {/* Subtle reel action column silhouette on right */}
          <div className="absolute right-3 bottom-20 z-10 flex flex-col items-center gap-3 opacity-85">
            {['♥', '💬', '↗'].map((sym, idx) => (
              <div
                key={idx}
                className="w-8 h-8 rounded-full bg-black/35 backdrop-blur-sm border border-white/10 flex items-center justify-center text-xs text-white"
              >
                {sym}
              </div>
            ))}
          </div>

          {/* Bottom metadata bar */}
          <div className="absolute inset-x-3 bottom-3.5 z-10 space-y-1.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {voice && (
                <span className="inline-flex items-center gap-1 rounded-full bg-black/55 backdrop-blur-md px-2.5 py-1 text-[10px] font-medium text-white/90 border border-white/10">
                  <MicIcon className="w-3 h-3 text-violet-300" />
                  {voice.name}
                </span>
              )}
              {music && (
                <span className="inline-flex items-center gap-1 rounded-full bg-black/55 backdrop-blur-md px-2.5 py-1 text-[10px] font-medium text-white/90 border border-white/10">
                  <MusicIcon className="w-3 h-3 text-amber-300" />
                  {music.id === 'none' ? 'Voice only' : music.label}
                </span>
              )}
            </div>
            <p className="text-[11px] font-medium text-white/75 truncate px-0.5">
              @autoreel • {style?.label}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
