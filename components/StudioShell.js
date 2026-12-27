'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useDeviceId } from '../lib/clientDevice'
import { DAILY_VIDEO_LIMIT } from '../lib/constants'
import {
  BrandMark,
  FilmIcon,
  HomeIcon,
  MenuIcon,
  PlusCircleIcon,
  SettingsIcon,
  XIcon,
} from './Icons'

const NAV_ITEMS = [
  { href: '/create', label: 'Create Reel', icon: PlusCircleIcon },
  { href: '/videos', label: 'My Videos', icon: FilmIcon },
  { href: '/settings', label: 'API Settings', icon: SettingsIcon },
]

export default function StudioShell({
  title,
  breadcrumb = 'Studio',
  headerAction = null,
  children,
}) {
  const pathname = usePathname()
  const deviceId = useDeviceId()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [usage, setUsage] = useState({
    remaining: DAILY_VIDEO_LIMIT,
    limit: DAILY_VIDEO_LIMIT,
    used: 0,
    unlimited: false,
    loaded: false,
  })
  const [apiReady, setApiReady] = useState(null)

  useEffect(() => {
    if (!deviceId) return
    fetch('/api/usage/check', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ deviceId }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (typeof data.remaining === 'number') {
          setUsage({
            remaining: data.remaining,
            limit: data.limit ?? DAILY_VIDEO_LIMIT,
            used: data.used ?? 0,
            unlimited: Boolean(data.unlimited),
            loaded: true,
          })
        }
      })
      .catch(() => {})
  }, [deviceId])

  useEffect(() => {
    fetch('/api/settings/get')
      .then((r) => r.json())
      .then((data) => {
        if (typeof data.ready === 'boolean') {
          setApiReady(data.ready)
        }
      })
      .catch(() => {})
  }, [pathname])

  const quotaPercent = usage.unlimited
    ? 100
    : Math.min(100, Math.round((usage.remaining / Math.max(1, usage.limit)) * 100))

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white border-r border-slate-200/90">
      {/* Brand header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
        <Link
          href="/"
          className="flex items-center gap-2.5 group focus:outline-none"
          onClick={() => setMobileOpen(false)}
        >
          <BrandMark className="w-8 h-8 transition-transform group-hover:scale-105" />
          <div className="leading-tight">
            <span className="block text-[17px] font-extrabold tracking-tight text-slate-900">
              Auto<span className="text-violet-600">Reel</span>
            </span>
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Studio
            </span>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
          aria-label="Close menu"
        >
          <XIcon className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const active = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                active
                  ? 'bg-violet-50 text-violet-700 ring-1 ring-violet-200/80'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon
                  className={`w-4 h-4 ${
                    active ? 'text-violet-600' : 'text-slate-400'
                  }`}
                />
                {item.label}
              </span>
              {item.href === '/settings' && apiReady === false && (
                <span
                  className="w-2 h-2 rounded-full bg-amber-400"
                  title="API keys need setup"
                />
              )}
              {item.href === '/settings' && apiReady === true && (
                <span
                  className="w-2 h-2 rounded-full bg-emerald-500"
                  title="All APIs connected"
                />
              )}
            </Link>
          )
        })}

        <div className="pt-3 mt-3 border-t border-slate-100">
          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-slate-500 hover:bg-slate-50 hover:text-slate-800 transition-colors"
          >
            <HomeIcon className="w-4 h-4 text-slate-400" />
            Landing Page
          </Link>
        </div>
      </nav>

      {/* Bottom quota & status */}
      <div className="p-4 border-t border-slate-100 space-y-3">
        <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5">
          <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
            <span className="text-slate-600">Daily Free Quota</span>
            <span
              className={
                usage.unlimited
                  ? 'text-emerald-600'
                  : usage.remaining > 0
                  ? 'text-violet-600'
                  : 'text-rose-600'
              }
            >
              {usage.unlimited
                ? 'Unlimited'
                : `${usage.remaining} / ${usage.limit} left`}
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                usage.unlimited
                  ? 'bg-emerald-500'
                  : usage.remaining > 0
                  ? 'bg-violet-600'
                  : 'bg-rose-500'
              }`}
              style={{ width: `${quotaPercent}%` }}
            />
          </div>
          <p className="mt-2 text-[11px] text-slate-500 leading-snug">
            {usage.unlimited
              ? 'Unlimited mode enabled on this server.'
              : 'Resets daily at 00:00 UTC.'}
          </p>
        </div>

        {apiReady === false && (
          <Link
            href="/settings"
            onClick={() => setMobileOpen(false)}
            className="block rounded-xl bg-amber-50 border border-amber-200/90 px-3 py-2.5 text-xs text-amber-900 hover:bg-amber-100/70 transition-colors"
          >
            <span className="font-semibold block">Finish API setup</span>
            <span className="text-amber-700">Add keys in Settings to render →</span>
          </Link>
        )}
      </div>
    </div>
  )

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-60 flex-shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-64 max-w-[82vw] h-full z-10 shadow-2xl">
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 hover:bg-slate-100"
              aria-label="Open navigation"
            >
              <MenuIcon className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                {breadcrumb}
              </div>
              {title && (
                <h1 className="text-base sm:text-lg font-bold text-slate-900 truncate">
                  {title}
                </h1>
              )}
            </div>
          </div>
          {headerAction && <div className="flex-shrink-0">{headerAction}</div>}
        </header>

        <main className="flex-1">{children}</main>
      </div>
    </div>
  )
}
