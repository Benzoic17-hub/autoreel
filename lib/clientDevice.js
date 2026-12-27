'use client'
import { useState, useEffect } from 'react'

const DEVICE_STORAGE_KEY = 'autoreel_device_id'
const LEGACY_DEVICE_KEY = 'deviceId'
const LOCAL_VIDEOS_KEY = 'autoreel_local_videos'
const LAST_PREVIEW_KEY = 'autoreel_last_preview'

export function getOrCreateDeviceId() {
  if (typeof window === 'undefined') return null
  let existing =
    localStorage.getItem(DEVICE_STORAGE_KEY) ||
    localStorage.getItem(LEGACY_DEVICE_KEY)

  if (!existing) {
    const randomPart =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID().replace(/-/g, '').slice(0, 16)
        : Math.random().toString(36).slice(2, 14)
    existing = `dev_${randomPart}`
  }

  localStorage.setItem(DEVICE_STORAGE_KEY, existing)
  return existing
}

export function useDeviceId() {
  const [deviceId, setDeviceId] = useState(null)

  useEffect(() => {
    setDeviceId(getOrCreateDeviceId())
  }, [])

  return deviceId
}

export function saveLocalVideo(video) {
  if (typeof window === 'undefined' || !video) return
  try {
    const existing = getLocalVideos()
    const filtered = existing.filter(
      (v) => v.videoUrl !== video.videoUrl && (!video.id || v.id !== video.id)
    )
    const entry = {
      id: video.id || `local_${Date.now()}`,
      topic: video.topic || 'Untitled Reel',
      script: video.script || '',
      videoUrl: video.videoUrl || '',
      audioUrl: video.audioUrl || '',
      captionStyle: video.captionStyle || 'bold',
      voiceId: video.voiceId || '',
      backgroundUrl: video.backgroundUrl || '',
      musicUrl: video.musicUrl || null,
      createdAt: video.createdAt || new Date().toISOString(),
    }
    localStorage.setItem(
      LOCAL_VIDEOS_KEY,
      JSON.stringify([entry, ...filtered].slice(0, 30))
    )
    sessionStorage.setItem(LAST_PREVIEW_KEY, JSON.stringify({ ...entry, remaining: video.remaining }))
  } catch {
    // Ignore storage quota errors
  }
}

export function getLocalVideos() {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(LOCAL_VIDEOS_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function removeLocalVideo(idOrUrl) {
  if (typeof window === 'undefined') return
  try {
    const existing = getLocalVideos()
    const next = existing.filter((v) => v.id !== idOrUrl && v.videoUrl !== idOrUrl)
    localStorage.setItem(LOCAL_VIDEOS_KEY, JSON.stringify(next))
  } catch {
    // Ignore
  }
}

export function getLastPreview() {
  if (typeof window === 'undefined') return null
  try {
    const raw = sessionStorage.getItem(LAST_PREVIEW_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}
