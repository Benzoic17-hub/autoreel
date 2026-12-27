'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { CAPTIONS, MUSIC, NICHES, STYLES, VOICES } from '../lib/constants'
import ReelPreviewPhone from '../components/ReelPreviewPhone'
import {
  ArrowRightIcon,
  BrandMark,
  CheckIcon,
  FilmIcon,
  MicIcon,
  MusicIcon,
  SettingsIcon,
  SparklesIcon,
} from '../components/Icons'

const DEMO_PRESETS = [
  {
    label: 'Motivation',
    niche: NICHES[0],
    style: STYLES[0],
    caption: CAPTIONS[0],
    voice: VOICES[1],
    music: MUSIC[0],
  },
  {
    label: 'Scary Stories',
    niche: NICHES[3],
    style: STYLES[2],
    caption: CAPTIONS[1],
    voice: VOICES[3],
    music: MUSIC[2],
  },
  {
    label: 'Money & Finance',
    niche: NICHES[1],
    style: STYLES[3],
    caption: CAPTIONS[3],
    voice: VOICES[4],
    music: MUSIC[3],
  },
  {
    label: 'Life Advice',
    niche: NICHES[2],
    style: STYLES[1],
    caption: CAPTIONS[2],
    voice: VOICES[0],
    music: MUSIC[1],
  },
]

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Choose a niche or topic',
    desc: 'Pick from 10 proven viral niches or type any custom prompt you want narrated.',
  },
  {
    step: '02',
    title: 'Dial in visuals, audio & captions',
    desc: 'Pair 9:16 footage with a studio AI narrator, soundtrack, and synced caption style.',
  },
  {
    step: '03',
    title: 'Export & publish anywhere',
    desc: 'Download your rendered MP4 and copy the script — ready for TikTok, Reels, or Shorts.',
  },
]

const FEATURES = [
  {
    icon: SparklesIcon,
    title: 'High-Retention AI Scripts',
    desc: 'Punchy 20–30 second hooks structured to keep viewers watching until the final frame.',
  },
  {
    icon: MicIcon,
    title: '5 Natural Studio Voices',
    desc: 'Powered by ElevenLabs narration with crisp pacing tailored for faceless storytelling.',
  },
  {
    icon: MusicIcon,
    title: 'Balanced Music Mixing',
    desc: 'Optional background tracks mixed softly beneath the voiceover with smooth fades.',
  },
  {
    icon: FilmIcon,
    title: 'Timed 9:16 Captions',
    desc: 'Phrase-by-phrase styled captions rendered directly into vertical MP4 exports.',
  },
]

export default function LandingPage() {
  const [activeDemo, setActiveDemo] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveDemo((prev) => (prev + 1) % DEMO_PRESETS.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [])

  const currentDemo = DEMO_PRESETS[activeDemo]

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Sticky Navbar */}
      <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-md border-b border-slate-200/75">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5 group">
            <BrandMark className="w-8 h-8 transition-transform group-hover:scale-105" />
            <span className="text-lg font-extrabold tracking-tight text-slate-900">
              Auto<span className="text-violet-600">Reel</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a href="#niches" className="hover:text-slate-900 transition-colors">
              Niches
            </a>
            <a href="#how-it-works" className="hover:text-slate-900 transition-colors">
              How it works
            </a>
            <Link href="/videos" className="hover:text-slate-900 transition-colors">
              My Videos
            </Link>
            <Link
              href="/settings"
              className="inline-flex items-center gap-1.5 hover:text-slate-900 transition-colors"
            >
              <SettingsIcon className="w-4 h-4 text-slate-400" />
              Settings
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/settings"
              className="md:hidden inline-flex items-center justify-center p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
              aria-label="API Settings"
            >
              <SettingsIcon className="w-4 h-4" />
            </Link>
            <Link
              href="/create"
              className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 hover:bg-violet-700 active:scale-[0.99] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all"
            >
              Open Studio
              <ArrowRightIcon className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-100 bg-gradient-to-b from-violet-50/60 via-white to-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[780px] h-[360px] rounded-full bg-violet-200/35 blur-3xl"
        />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            {/* Hero copy */}
            <div className="lg:col-span-7 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 rounded-full bg-violet-100/80 border border-violet-200/80 px-3.5 py-1.5 text-xs font-semibold text-violet-700 mb-6">
                <SparklesIcon className="w-3.5 h-3.5" />
                AI Script + Voiceover + Timed Captions + 9:16 MP4
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[56px] font-black tracking-tight text-slate-900 leading-[1.08] mb-5">
                Create viral faceless{' '}
                <span className="bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent">
                  videos on auto-pilot
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl mx-auto lg:mx-0 mb-8">
                Turn any topic into a studio-narrated vertical video with synced
                captions and background music — built for TikTok, Instagram
                Reels, and YouTube Shorts.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 mb-7">
                <Link
                  href="/create"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl bg-violet-600 hover:bg-violet-700 px-7 py-4 text-base font-bold text-white shadow-brand transition-all active:scale-[0.99]"
                >
                  <SparklesIcon className="w-4 h-4" />
                  Create Your First Video
                  <ArrowRightIcon className="w-4 h-4" />
                </Link>
                <a
                  href="#niches"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 px-6 py-4 text-base font-semibold text-slate-700 transition-colors"
                >
                  Browse Niches
                </a>
              </div>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-2 text-xs font-medium text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <CheckIcon className="w-3.5 h-3.5 text-emerald-500" />2 free
                  videos every day
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckIcon className="w-3.5 h-3.5 text-emerald-500" />
                  Ready in ~1–2 minutes
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckIcon className="w-3.5 h-3.5 text-emerald-500" />
                  No editing skills needed
                </span>
              </div>
            </div>

            {/* Interactive 9:16 Live Preview */}
            <div className="lg:col-span-5 flex flex-col items-center">
              <ReelPreviewPhone
                topic={currentDemo.niche.sampleHook}
                style={currentDemo.style}
                caption={currentDemo.caption}
                voice={currentDemo.voice}
                music={currentDemo.music}
              />

              {/* Interactive preset switcher */}
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                {DEMO_PRESETS.map((preset, idx) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setActiveDemo(idx)}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-all ${
                      activeDemo === idx
                        ? 'bg-violet-600 text-white shadow-sm'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {preset.niche.emoji} {preset.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Niches Showcase */}
      <section id="niches" className="bg-slate-50 py-16 sm:py-20 border-b border-slate-200/70">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-xs font-bold uppercase tracking-widest text-violet-600 mb-2">
              Pick Your Niche
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-3">
              Built for every viral faceless channel
            </h2>
            <p className="text-sm sm:text-base text-slate-600">
              Click any niche below to jump straight into the studio with that
              preset ready to customize.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
            {NICHES.map((niche) => (
              <Link
                key={niche.id}
                href={`/create?niche=${encodeURIComponent(niche.id)}`}
                className="group rounded-2xl bg-white border border-slate-200/90 hover:border-violet-400 p-5 text-left shadow-soft hover:shadow-md transition-all hover:-translate-y-0.5"
              >
                <div className="text-2xl mb-3 transition-transform group-hover:scale-110 inline-block">
                  {niche.emoji}
                </div>
                <div className="text-sm font-bold text-slate-900 group-hover:text-violet-700 transition-colors mb-1">
                  {niche.label}
                </div>
                <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">
                  {niche.desc}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-16 sm:py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-12">
            <p className="text-xs font-bold uppercase tracking-widest text-violet-600 mb-2">
              Simple Workflow
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-3">
              From idea to 9:16 MP4 in 3 steps
            </h2>
            <p className="text-sm sm:text-base text-slate-600">
              No timeline editing, no caption alignment headaches, no stock hunt.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {HOW_IT_WORKS.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-slate-200/90 bg-slate-50/60 p-6"
              >
                <div className="w-10 h-10 rounded-xl bg-violet-600 text-white font-extrabold text-sm flex items-center justify-center shadow-sm mb-4">
                  {item.step}
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>

          {/* Feature Grid */}
          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {FEATURES.map((feat) => {
              const Icon = feat.icon
              return (
                <div
                  key={feat.title}
                  className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft"
                >
                  <div className="w-9 h-9 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center mb-3.5">
                    <Icon className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 mb-1.5">
                    {feat.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {feat.desc}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="px-4 sm:px-6 lg:px-8 pb-16 sm:pb-20">
        <div className="max-w-5xl mx-auto rounded-3xl bg-gradient-to-br from-violet-600 via-violet-700 to-indigo-700 px-6 sm:px-12 py-12 sm:py-16 text-center text-white shadow-xl">
          <h2 className="text-2xl sm:text-4xl font-black tracking-tight mb-3">
            Start creating faceless reels today
          </h2>
          <p className="text-violet-100 text-sm sm:text-base max-w-lg mx-auto mb-8">
            Generate up to 2 free vertical videos every day. Customize your
            script, voiceover, music, and captions in one studio.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/create"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl bg-white hover:bg-violet-50 px-8 py-4 text-base font-bold text-violet-700 shadow-md transition-all"
            >
              <SparklesIcon className="w-4 h-4" />
              Launch AutoReel Studio
            </Link>
            <Link
              href="/settings"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 px-6 py-4 text-sm font-semibold text-white transition-colors"
            >
              <SettingsIcon className="w-4 h-4" />
              Configure API Keys
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-slate-950 text-slate-400 py-10 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <BrandMark className="w-7 h-7" />
            <span className="text-sm font-bold text-white">AutoReel</span>
            <span className="text-xs text-slate-500">
              • AI Faceless Video Studio
            </span>
          </div>
          <div className="flex items-center gap-6 text-xs font-medium">
            <Link href="/create" className="hover:text-white transition-colors">
              Studio
            </Link>
            <Link href="/videos" className="hover:text-white transition-colors">
              My Videos
            </Link>
            <Link href="/settings" className="hover:text-white transition-colors">
              API Settings
            </Link>
          </div>
          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} AutoReel. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  )
}
