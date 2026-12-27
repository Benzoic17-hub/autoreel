'use client'
import { useState, useEffect, useRef, Suspense } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import StudioShell from '../../components/StudioShell'
import ReelPreviewPhone from '../../components/ReelPreviewPhone'
import { useDeviceId } from '../../lib/clientDevice'
import {
  CAPTIONS,
  DAILY_VIDEO_LIMIT,
  MUSIC,
  NICHES,
  STYLES,
  TOPIC_PROMPTS,
  VOICES,
  WIZARD_STEPS,
} from '../../lib/constants'
import {
  AlertCircleIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  MicIcon,
  MusicIcon,
  PauseIcon,
  PlayIcon,
  SparklesIcon,
} from '../../components/Icons'

function CreateStudioContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const deviceId = useDeviceId()

  const [step, setStep] = useState(1)
  const [topicMode, setTopicMode] = useState('presets') // 'presets' | 'custom'
  const [selectedNiche, setSelectedNiche] = useState(null)
  const [customTopic, setCustomTopic] = useState('')
  const [selectedStyle, setSelectedStyle] = useState(STYLES[0])
  const [selectedVoice, setSelectedVoice] = useState(VOICES[0])
  const [selectedMusic, setSelectedMusic] = useState(MUSIC[0])
  const [selectedCaption, setSelectedCaption] = useState(CAPTIONS[0])
  const [playingTrackId, setPlayingTrackId] = useState(null)
  const [usage, setUsage] = useState({
    canGenerate: true,
    remaining: DAILY_VIDEO_LIMIT,
    unlimited: false,
  })
  const [apiReady, setApiReady] = useState(null)
  const [error, setError] = useState('')

  const audioRef = useRef(null)
  const customInputRef = useRef(null)

  // Pre-select niche if navigated from landing page (?niche=...)
  useEffect(() => {
    const nicheParam = searchParams.get('niche')
    if (nicheParam) {
      const match = NICHES.find((n) => n.id === nicheParam)
      if (match) {
        setSelectedNiche(match)
        setTopicMode('presets')
        setCustomTopic('')
      }
    }
  }, [searchParams])

  // Load daily quota once deviceId is initialized on client
  useEffect(() => {
    if (!deviceId) return
    fetch('/api/usage/check', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ deviceId }),
    })
      .then((r) => r.json())
      .then((d) => {
        if (typeof d.canGenerate === 'boolean') {
          setUsage({
            canGenerate: d.canGenerate,
            remaining: d.remaining ?? DAILY_VIDEO_LIMIT,
            unlimited: Boolean(d.unlimited),
          })
        }
      })
      .catch(() => {})
  }, [deviceId])

  // Check API setup status so we can gently notify before generation
  useEffect(() => {
    fetch('/api/settings/get')
      .then((r) => r.json())
      .then((d) => {
        if (typeof d.ready === 'boolean') setApiReady(d.ready)
      })
      .catch(() => {})
  }, [])

  // Stop audio preview whenever step changes or component unmounts
  const stopAudioPreview = () => {
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current.currentTime = 0
      audioRef.current = null
    }
    setPlayingTrackId(null)
  }

  useEffect(() => {
    if (step !== 3) stopAudioPreview()
  }, [step])

  useEffect(() => {
    return () => stopAudioPreview()
  }, [])

  const toggleMusicPreview = (e, track) => {
    e.stopPropagation()
    if (!track.url) return

    if (playingTrackId === track.id) {
      stopAudioPreview()
      return
    }

    stopAudioPreview()
    const audio = new Audio(track.url)
    audio.volume = 0.45
    audio.onended = () => setPlayingTrackId(null)
    audio.onerror = () => setPlayingTrackId(null)
    audio.play().catch(() => setPlayingTrackId(null))
    audioRef.current = audio
    setPlayingTrackId(track.id)
  }

  const finalTopic = customTopic.trim() || selectedNiche?.label || ''
  const previewHook =
    customTopic.trim() ||
    selectedNiche?.sampleHook ||
    NICHES[0].sampleHook

  const canProceedFromStep1 = Boolean(finalTopic)
  const canProceed = step === 1 ? canProceedFromStep1 : true

  const goToStep = (targetStep) => {
    if (targetStep > 1 && !canProceedFromStep1) {
      setError('Pick a preset niche or write a custom topic to continue.')
      return
    }
    setError('')
    setStep(targetStep)
  }

  const handleNext = () => {
    if (!canProceed) {
      setError('Please select a niche or enter a custom topic to continue.')
      return
    }
    setError('')
    setStep((s) => Math.min(5, s + 1))
  }

  const handleGenerate = () => {
    if (!finalTopic) {
      setError('Please select a niche or enter a custom topic.')
      setStep(1)
      return
    }
    if (!usage.canGenerate && !usage.unlimited) {
      setError('You have reached your daily limit of 2 free videos. Come back tomorrow!')
      return
    }

    stopAudioPreview()
    setError('')

    const query = new URLSearchParams({
      topic: finalTopic,
      deviceId: deviceId || 'anonymous',
      backgroundUrl: selectedStyle.url,
      musicUrl: selectedMusic.url || 'none',
      captionStyle: selectedCaption.id,
      voiceId: selectedVoice.id,
    })

    router.push(`/loading?${query.toString()}`)
  }

  const progressPercent = (step / WIZARD_STEPS.length) * 100

  return (
    <StudioShell
      breadcrumb="Studio › Video Wizard"
      title="Create a New Faceless Reel"
      headerAction={
        <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-violet-50 border border-violet-200/80 px-3 py-1 text-xs font-semibold text-violet-700">
          Step {step} of {WIZARD_STEPS.length}
        </span>
      }
    >
      {/* Stepper Bar */}
      <div className="bg-white border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 py-4">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center justify-between gap-2 mb-3">
            {WIZARD_STEPS.map((s) => {
              const isCompleted = step > s.id
              const isCurrent = step === s.id
              const isClickable = s.id === 1 || canProceedFromStep1

              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => isClickable && goToStep(s.id)}
                  disabled={!isClickable}
                  className={`flex items-center gap-2 text-left transition-opacity ${
                    isClickable ? 'cursor-pointer' : 'cursor-not-allowed opacity-50'
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                      isCompleted
                        ? 'bg-emerald-500 text-white'
                        : isCurrent
                        ? 'bg-violet-600 text-white shadow-sm'
                        : 'bg-slate-200 text-slate-500'
                    }`}
                  >
                    {isCompleted ? <CheckIcon className="w-3.5 h-3.5" /> : s.id}
                  </span>
                  <span
                    className={`hidden sm:inline text-xs font-semibold ${
                      isCurrent
                        ? 'text-violet-700'
                        : isCompleted
                        ? 'text-slate-800'
                        : 'text-slate-400'
                    }`}
                  >
                    {s.label}
                  </span>
                </button>
              )
            })}
          </div>
          <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-600 to-indigo-500 transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
          {/* Left Wizard Column */}
          <div className="xl:col-span-7 space-y-6">
            {/* Step 1: Niche / Topic */}
            {step === 1 && (
              <div className="animate-fade-up space-y-5">
                <div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                    Choose your niche or topic
                  </h2>
                  <p className="text-sm text-slate-500 mt-1">
                    Pick a proven viral preset or enter a custom prompt for your
                    AI script.
                  </p>
                </div>

                {/* Working Segmented Toggle */}
                <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200/70">
                  <button
                    type="button"
                    onClick={() => setTopicMode('presets')}
                    className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      topicMode === 'presets'
                        ? 'bg-white text-violet-700 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Popular Presets
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTopicMode('custom')
                      setTimeout(() => customInputRef.current?.focus(), 40)
                    }}
                    className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      topicMode === 'custom'
                        ? 'bg-white text-violet-700 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Custom Topic
                  </button>
                </div>

                {topicMode === 'custom' ? (
                  <div className="space-y-4">
                    <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-soft">
                      <label
                        htmlFor="custom-topic"
                        className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2"
                      >
                        Describe your reel idea
                      </label>
                      <textarea
                        id="custom-topic"
                        ref={customInputRef}
                        rows={3}
                        maxLength={300}
                        value={customTopic}
                        onChange={(e) => {
                          setCustomTopic(e.target.value)
                          if (e.target.value.trim()) {
                            setSelectedNiche(null)
                            setError('')
                          }
                        }}
                        placeholder="e.g., 3 psychology tricks that immediately make people listen to you..."
                        className="w-full rounded-xl border border-slate-200 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 px-3.5 py-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none resize-none transition-all"
                      />
                      <div className="mt-2 flex items-center justify-between text-xs text-slate-400">
                        <span>Keep it specific for a stronger opening hook</span>
                        <span>{customTopic.length} / 300</span>
                      </div>
                    </div>

                    <div>
                      <p className="text-xs font-semibold text-slate-500 mb-2">
                        Quick inspiration:
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {TOPIC_PROMPTS.map((prompt) => (
                          <button
                            key={prompt}
                            type="button"
                            onClick={() => {
                              setCustomTopic(prompt)
                              setSelectedNiche(null)
                              setError('')
                            }}
                            className="rounded-full bg-white hover:bg-violet-50 border border-slate-200 hover:border-violet-300 px-3 py-1.5 text-xs text-slate-700 hover:text-violet-700 transition-colors text-left"
                          >
                            {prompt}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {NICHES.map((niche) => {
                      const active = selectedNiche?.id === niche.id
                      return (
                        <button
                          key={niche.id}
                          type="button"
                          onClick={() => {
                            setSelectedNiche(active ? null : niche)
                            setCustomTopic('')
                            setError('')
                          }}
                          className={`group rounded-2xl p-4 text-left border-2 transition-all flex items-start justify-between gap-3 ${
                            active
                              ? 'bg-violet-50/70 border-violet-600 shadow-sm'
                              : 'bg-white border-slate-200/90 hover:border-violet-300 hover:bg-slate-50/50'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-lg">{niche.emoji}</span>
                              <span className="text-sm font-bold text-slate-900 truncate">
                                {niche.label}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 leading-relaxed">
                              {niche.desc}
                            </p>
                          </div>
                          <span
                            className={`mt-0.5 w-5 h-5 rounded-full flex-shrink-0 flex items-center justify-center border transition-colors ${
                              active
                                ? 'bg-violet-600 border-violet-600 text-white'
                                : 'border-slate-300 bg-white'
                            }`}
                          >
                            {active && <CheckIcon className="w-3 h-3" />}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Step 2: Background Visuals */}
            {step === 2 && (
              <div className="animate-fade-up space-y-5">
                <div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                    Background Visuals
                  </h2>
                  <p className="text-sm text-slate-500 mt-1">
                    Select the 9:16 video backdrop for your reel. Footage loops
                    smoothly behind your captions.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {STYLES.map((style) => {
                    const active = selectedStyle.id === style.id
                    return (
                      <button
                        key={style.id}
                        type="button"
                        onClick={() => setSelectedStyle(style)}
                        className={`group rounded-2xl overflow-hidden text-left border-2 transition-all bg-white ${
                          active
                            ? 'border-violet-600 ring-2 ring-violet-500/20 shadow-md'
                            : 'border-slate-200/90 hover:border-violet-300 shadow-soft'
                        }`}
                      >
                        <div
                          className={`relative h-32 w-full overflow-hidden bg-gradient-to-br ${style.gradient}`}
                        >
                          <video
                            src={style.url}
                            autoPlay
                            loop
                            muted
                            playsInline
                            className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-500"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/15" />
                          <span className="absolute top-2.5 left-2.5 rounded-full bg-black/50 backdrop-blur-sm px-2.5 py-0.5 text-xs font-medium text-white">
                            {style.emoji} 9:16
                          </span>
                          {active && (
                            <span className="absolute top-2.5 right-2.5 w-6 h-6 rounded-full bg-violet-600 text-white flex items-center justify-center shadow">
                              <CheckIcon className="w-3.5 h-3.5" />
                            </span>
                          )}
                        </div>
                        <div className="p-4">
                          <div className="text-sm font-bold text-slate-900 mb-0.5">
                            {style.label}
                          </div>
                          <p className="text-xs text-slate-500">{style.desc}</p>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Step 3: Voice & Background Music */}
            {step === 3 && (
              <div className="animate-fade-up space-y-6">
                <div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                    Voice & Soundtrack
                  </h2>
                  <p className="text-sm text-slate-500 mt-1">
                    Pick your ElevenLabs narrator and an optional background
                    track. Click play to preview any soundtrack.
                  </p>
                </div>

                {/* Narrator Voices */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                    <MicIcon className="w-3.5 h-3.5 text-violet-600" />
                    AI Narrator Voice
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {VOICES.map((voice) => {
                      const active = selectedVoice.id === voice.id
                      return (
                        <button
                          key={voice.id}
                          type="button"
                          onClick={() => setSelectedVoice(voice)}
                          className={`rounded-xl p-3.5 text-left border-2 transition-all ${
                            active
                              ? 'bg-violet-50/70 border-violet-600'
                              : 'bg-white border-slate-200/90 hover:border-violet-300'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="text-sm font-bold text-slate-900">
                              {voice.name}
                            </span>
                            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                              {voice.gender} • {voice.tag}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 leading-snug">
                            {voice.desc}
                          </p>
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Background Music */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                    <MusicIcon className="w-3.5 h-3.5 text-violet-600" />
                    Background Music (mixed softly under narration)
                  </div>
                  <div className="space-y-2.5">
                    {MUSIC.map((track) => {
                      const active = selectedMusic.id === track.id
                      const isPlaying = playingTrackId === track.id
                      return (
                        <div
                          key={track.id}
                          role="button"
                          tabIndex={0}
                          onClick={() => setSelectedMusic(track)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault()
                              setSelectedMusic(track)
                            }
                          }}
                          className={`rounded-xl p-3.5 border-2 transition-all flex items-center justify-between gap-3 cursor-pointer ${
                            active
                              ? 'bg-violet-50/70 border-violet-600'
                              : 'bg-white border-slate-200/90 hover:border-violet-300'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            {track.url ? (
                              <button
                                type="button"
                                onClick={(e) => toggleMusicPreview(e, track)}
                                aria-label={
                                  isPlaying
                                    ? `Pause ${track.label}`
                                    : `Preview ${track.label}`
                                }
                                className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors ${
                                  isPlaying
                                    ? 'bg-violet-600 text-white shadow-sm'
                                    : 'bg-slate-100 text-slate-700 hover:bg-violet-100 hover:text-violet-700'
                                }`}
                              >
                                {isPlaying ? (
                                  <PauseIcon className="w-4 h-4" />
                                ) : (
                                  <PlayIcon className="w-4 h-4 ml-0.5" />
                                )}
                              </button>
                            ) : (
                              <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-lg flex-shrink-0">
                                {track.emoji}
                              </div>
                            )}

                            <div className="min-w-0">
                              <div className="text-sm font-bold text-slate-900 truncate">
                                {track.label}
                              </div>
                              <p className="text-xs text-slate-500 truncate">
                                {track.desc}
                              </p>
                            </div>
                          </div>

                          <span
                            className={`w-5 h-5 rounded-full flex-shrink-0 flex items-center justify-center border ${
                              active
                                ? 'bg-violet-600 border-violet-600 text-white'
                                : 'border-slate-300 bg-white'
                            }`}
                          >
                            {active && <CheckIcon className="w-3 h-3" />}
                          </span>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* Step 4: Caption Style */}
            {step === 4 && (
              <div className="animate-fade-up space-y-5">
                <div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                    Caption Style
                  </h2>
                  <p className="text-sm text-slate-500 mt-1">
                    Captions are automatically broken into timed phrases and
                    rendered right on top of your video.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {CAPTIONS.map((cap) => {
                    const active = selectedCaption.id === cap.id
                    return (
                      <button
                        key={cap.id}
                        type="button"
                        onClick={() => setSelectedCaption(cap)}
                        className={`rounded-2xl p-4 text-left border-2 transition-all bg-white ${
                          active
                            ? 'border-violet-600 ring-2 ring-violet-500/15 shadow-sm'
                            : 'border-slate-200/90 hover:border-violet-300'
                        }`}
                      >
                        <div className="rounded-xl bg-slate-950 h-24 px-3 flex items-center justify-center text-center mb-3 overflow-hidden">
                          <span
                            className="text-lg leading-tight"
                            style={cap.previewStyle}
                          >
                            STOP SCROLLING
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <div className="text-sm font-bold text-slate-900">
                              {cap.label}
                            </div>
                            <p className="text-xs text-slate-500 mt-0.5">
                              {cap.desc}
                            </p>
                          </div>
                          {active && (
                            <span className="w-5 h-5 rounded-full bg-violet-600 text-white flex items-center justify-center flex-shrink-0">
                              <CheckIcon className="w-3 h-3" />
                            </span>
                          )}
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Step 5: Review & Generate */}
            {step === 5 && (
              <div className="animate-fade-up space-y-5">
                <div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                    Review & Generate
                  </h2>
                  <p className="text-sm text-slate-500 mt-1">
                    Confirm your selections below. Rendering usually finishes in
                    60–90 seconds.
                  </p>
                </div>

                <div className="rounded-2xl bg-white border border-slate-200 divide-y divide-slate-100 shadow-soft overflow-hidden">
                  {[
                    {
                      label: 'Topic / Niche',
                      value: finalTopic,
                      sub: selectedNiche ? 'Preset niche' : 'Custom prompt',
                      editStep: 1,
                    },
                    {
                      label: 'Background Visuals',
                      value: `${selectedStyle.emoji} ${selectedStyle.label}`,
                      sub: selectedStyle.desc,
                      editStep: 2,
                    },
                    {
                      label: 'Narrator Voice',
                      value: `${selectedVoice.name} (${selectedVoice.tag})`,
                      sub: selectedVoice.desc,
                      editStep: 3,
                    },
                    {
                      label: 'Background Music',
                      value: `${selectedMusic.emoji} ${selectedMusic.label}`,
                      sub: selectedMusic.desc,
                      editStep: 3,
                    },
                    {
                      label: 'Caption Style',
                      value: selectedCaption.label,
                      sub: selectedCaption.desc,
                      editStep: 4,
                    },
                  ].map((row) => (
                    <div
                      key={row.label}
                      className="px-5 py-3.5 flex items-center justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                          {row.label}
                        </div>
                        <div className="text-sm font-bold text-slate-900 truncate">
                          {row.value}
                        </div>
                        <div className="text-xs text-slate-500 truncate">
                          {row.sub}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setStep(row.editStep)}
                        className="text-xs font-semibold text-violet-600 hover:text-violet-800 px-2.5 py-1 rounded-lg hover:bg-violet-50 flex-shrink-0 transition-colors"
                      >
                        Edit
                      </button>
                    </div>
                  ))}
                </div>

                {apiReady === false && (
                  <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 flex items-start gap-3">
                    <AlertCircleIcon className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                    <div className="text-xs text-amber-900 leading-relaxed">
                      <span className="font-bold block mb-0.5">
                        API keys not fully configured yet
                      </span>
                      To generate a real MP4, add your OpenAI, ElevenLabs, and
                      Shotstack keys (plus Neon DATABASE_URL) in{' '}
                      <Link
                        href="/settings"
                        className="underline font-semibold hover:text-amber-700"
                      >
                        API Settings
                      </Link>
                      .
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleGenerate}
                  disabled={!usage.canGenerate && !usage.unlimited}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed px-6 py-4 text-base font-bold text-white shadow-brand transition-all active:scale-[0.99]"
                >
                  <SparklesIcon className="w-5 h-5" />
                  Generate My Video
                </button>
                <p className="text-center text-xs text-slate-400">
                  {usage.unlimited
                    ? 'Unlimited renders enabled'
                    : `${usage.remaining} free video${
                        usage.remaining === 1 ? '' : 's'
                      } remaining today`}
                </p>
              </div>
            )}

            {/* Inline Error Banner (visible on EVERY step!) */}
            {error && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 flex items-center gap-2.5 text-sm text-rose-700">
                <AlertCircleIcon className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Step Footer Navigation */}
            <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-3">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={() => {
                    setError('')
                    setStep((s) => s - 1)
                  }}
                  className="inline-flex items-center gap-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition-colors"
                >
                  <ArrowLeftIcon className="w-4 h-4" />
                  Back
                </button>
              ) : (
                <div />
              )}

              {step < 5 && (
                <button
                  type="button"
                  onClick={handleNext}
                  className={`inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold transition-all ${
                    canProceed
                      ? 'bg-violet-600 hover:bg-violet-700 text-white shadow-sm'
                      : 'bg-slate-200 text-slate-500 hover:bg-slate-300'
                  }`}
                >
                  Continue
                  <ArrowRightIcon className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Right Sticky Live 9:16 Phone Preview */}
          <div className="xl:col-span-5 xl:sticky xl:top-24">
            <div className="rounded-3xl bg-white border border-slate-200/90 p-5 sm:p-6 shadow-soft">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Live Reel Preview
                  </h3>
                  <p className="text-xs text-slate-500">
                    Updates instantly as you customize
                  </p>
                </div>
                <span className="rounded-full bg-violet-50 px-2.5 py-1 text-[11px] font-semibold text-violet-700">
                  9:16 Vertical
                </span>
              </div>

              <ReelPreviewPhone
                topic={previewHook}
                style={selectedStyle}
                caption={selectedCaption}
                voice={selectedVoice}
                music={selectedMusic}
                compact
              />

              <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-lg bg-slate-50 px-3 py-2">
                  <span className="block text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                    Caption
                  </span>
                  <span className="font-semibold text-slate-700">
                    {selectedCaption.label}
                  </span>
                </div>
                <div className="rounded-lg bg-slate-50 px-3 py-2">
                  <span className="block text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                    Audio
                  </span>
                  <span className="font-semibold text-slate-700 truncate block">
                    {selectedVoice.name} •{' '}
                    {selectedMusic.id === 'none' ? 'No music' : selectedMusic.label}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </StudioShell>
  )
}

export default function CreatePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 flex items-center justify-center text-sm text-slate-500">
          Loading studio...
        </div>
      }
    >
      <CreateStudioContent />
    </Suspense>
  )
}
