export const DAILY_VIDEO_LIMIT = 2

export const WIZARD_STEPS = [
  { id: 1, label: 'Niche', shortLabel: 'Niche' },
  { id: 2, label: 'Visuals', shortLabel: 'Style' },
  { id: 3, label: 'Audio', shortLabel: 'Audio' },
  { id: 4, label: 'Captions', shortLabel: 'Captions' },
  { id: 5, label: 'Generate', shortLabel: 'Review' },
]

export const NICHES = [
  {
    id: 'motivation',
    emoji: '💪',
    label: 'Motivation',
    desc: 'Inspiring hooks that push viewers to take action',
    sampleHook: 'Discipline beats motivation every single morning.',
  },
  {
    id: 'money',
    emoji: '💰',
    label: 'Money & Side Hustles',
    desc: 'Personal finance tips and smart ways to earn more',
    sampleHook: '3 simple money habits that compound quietly.',
  },
  {
    id: 'life',
    emoji: '🧠',
    label: 'Life Advice',
    desc: 'Timeless wisdom and perspective shifts',
    sampleHook: 'Nobody tells you this in your twenties.',
  },
  {
    id: 'scary',
    emoji: '😨',
    label: 'Scary Stories',
    desc: 'Suspenseful, spine-chilling short horror tales',
    sampleHook: 'Never open the door if it knocks three times.',
  },
  {
    id: 'relationships',
    emoji: '❤️',
    label: 'Relationships',
    desc: 'Honest psychology on love, trust, and connection',
    sampleHook: 'Real respect shows up in the quiet moments.',
  },
  {
    id: 'africa',
    emoji: '🌍',
    label: 'Africa Stories',
    desc: 'Rich African history, culture, and untold legends',
    sampleHook: 'The forgotten empire that amazed the world.',
  },
  {
    id: 'fitness',
    emoji: '🏋️',
    label: 'Fitness',
    desc: 'High-retention workout and nutrition breakdowns',
    sampleHook: 'One tweak that doubles your recovery overnight.',
  },
  {
    id: 'tech',
    emoji: '📱',
    label: 'Tech & AI',
    desc: 'Fast explainers on AI tools and future tech',
    sampleHook: 'This AI workflow saves creators 10 hours a week.',
  },
  {
    id: 'mindset',
    emoji: '🎯',
    label: 'Mindset',
    desc: 'Mental toughness, focus, and deep work habits',
    sampleHook: 'Protect your first hour like your future depends on it.',
  },
  {
    id: 'success',
    emoji: '🏆',
    label: 'Success',
    desc: 'Daily systems of high-performing builders',
    sampleHook: 'Tiny daily systems outlast big bursts of effort.',
  },
]

export const TOPIC_PROMPTS = [
  '5 psychology tricks that boost confidence instantly',
  'Why waking up at 5 AM changed my focus forever',
  'The wildest unsolved mystery from ancient history',
  '3 AI tools that feel illegal to know in 2026',
]

export const STYLES = [
  {
    id: 'city',
    emoji: '🌆',
    label: 'City Timelapse',
    desc: 'Fast-paced urban energy and skyline motion',
    url: 'https://shotstack-assets.s3.amazonaws.com/footage/city-timelapse.mp4',
    accent: '#3B82F6',
    gradient: 'from-blue-600/80 via-indigo-900/70 to-slate-950',
  },
  {
    id: 'beach',
    emoji: '🌊',
    label: 'Nature & Ocean',
    desc: 'Calm aerial coastline waves and scenic views',
    url: 'https://shotstack-assets.s3.amazonaws.com/footage/beach-overhead.mp4',
    accent: '#06B6D4',
    gradient: 'from-cyan-600/80 via-teal-900/70 to-slate-950',
  },
  {
    id: 'abstract',
    emoji: '🌌',
    label: 'Abstract & Dark',
    desc: 'Moody, hypnotic visuals built for storytelling',
    url: 'https://shotstack-assets.s3.amazonaws.com/footage/abstract-background-1.mp4',
    accent: '#8B5CF6',
    gradient: 'from-violet-600/80 via-purple-950/80 to-slate-950',
  },
  {
    id: 'street',
    emoji: '🛹',
    label: 'Urban Action',
    desc: 'Dynamic street movement with gritty momentum',
    url: 'https://shotstack-assets.s3.amazonaws.com/footage/skateboarder.mp4',
    accent: '#10B981',
    gradient: 'from-emerald-600/80 via-slate-900/80 to-slate-950',
  },
]

export const VOICES = [
  {
    id: '21m00Tcm4TlvDq8ikWAM',
    name: 'Rachel',
    tag: 'Clear & Crisp',
    gender: 'Female',
    desc: 'Balanced, engaging narrator great for explainers and advice',
  },
  {
    id: 'pNInz6obpgDQGcFmaJgB',
    name: 'Adam',
    tag: 'Deep Viral',
    gender: 'Male',
    desc: 'Commanding, resonant voice popular for viral faceless reels',
  },
  {
    id: 'ErXwobaYiN019PkySvjV',
    name: 'Antoni',
    tag: 'Warm Storyteller',
    gender: 'Male',
    desc: 'Natural conversational cadence for mindset and culture stories',
  },
  {
    id: 'EXAVITQu4vr4xnSDxMaL',
    name: 'Bella',
    tag: 'Dramatic',
    gender: 'Female',
    desc: 'Expressive tone ideal for suspense, horror, and hooks',
  },
  {
    id: 'TxGEqnHWrfWFTfGW9XjX',
    name: 'Josh',
    tag: 'Bold & Energetic',
    gender: 'Male',
    desc: 'Fast, punchy delivery for motivation, tech, and finance',
  },
]

export const DEFAULT_VOICE_ID = VOICES[0].id

export const MUSIC = [
  {
    id: 'motions',
    emoji: '🎵',
    label: 'Motions',
    desc: 'Upbeat, bright momentum for hooks and tips',
    url: 'https://shotstack-assets.s3.amazonaws.com/music/freepd/motions.mp3',
    accent: '#F59E0B',
  },
  {
    id: 'algorithms',
    emoji: '🎶',
    label: 'Algorithms',
    desc: 'Modern electronic pulse for tech and AI reels',
    url: 'https://shotstack-assets.s3.amazonaws.com/music/freepd/algorithms.mp3',
    accent: '#3B82F6',
  },
  {
    id: 'documentary',
    emoji: '🎬',
    label: 'Documentary',
    desc: 'Deep atmospheric underscore for stories',
    url: 'https://shotstack-assets.s3.amazonaws.com/music/freepd/documentary.mp3',
    accent: '#8B5CF6',
  },
  {
    id: 'hiphop',
    emoji: '🔥',
    label: 'Hip Hop',
    desc: 'Bold rhythm for motivation and finance',
    url: 'https://shotstack-assets.s3.amazonaws.com/music/freepd/hip-hop.mp3',
    accent: '#EF4444',
  },
  {
    id: 'business',
    emoji: '💼',
    label: 'Business Rock',
    desc: 'Clean, confident energy for productivity clips',
    url: 'https://shotstack-assets.s3.amazonaws.com/music/freepd/business-rock.mp3',
    accent: '#0EA5E9',
  },
  {
    id: 'none',
    emoji: '🔇',
    label: 'No Background Music',
    desc: 'Pure voiceover only — crisp and distraction-free',
    url: null,
    accent: '#64748B',
  },
]

export const CAPTIONS = [
  {
    id: 'bold',
    label: 'Bold Stroke',
    desc: 'High-contrast white uppercase with thick outline',
    previewStyle: {
      color: '#FFFFFF',
      fontWeight: 900,
      textTransform: 'uppercase',
      letterSpacing: '0.02em',
      textShadow:
        '-2px -2px 0 #000, 2px -2px 0 #000, -2px 2px 0 #000, 2px 2px 0 #000, 0 4px 14px rgba(0,0,0,0.85)',
    },
    shotstackStyle:
      'color:#FFFFFF;font-size:66px;font-weight:900;text-transform:uppercase;letter-spacing:1px;line-height:1.25;font-family:Arial Black,Impact,Arial,sans-serif;text-shadow:-4px -4px 0 #000,4px -4px 0 #000,-4px 4px 0 #000,4px 4px 0 #000,0 8px 20px rgba(0,0,0,0.9);',
  },
  {
    id: 'glow',
    label: 'Neon Glow',
    desc: 'Electric blue glow that pops on dark footage',
    previewStyle: {
      color: '#93C5FD',
      fontWeight: 800,
      letterSpacing: '0.02em',
      textShadow: '0 0 12px #3B82F6, 0 0 24px #2563EB, 0 2px 6px rgba(0,0,0,0.9)',
    },
    shotstackStyle:
      'color:#93C5FD;font-size:62px;font-weight:800;letter-spacing:1px;line-height:1.28;font-family:Arial,Helvetica,sans-serif;text-shadow:0 0 18px #3B82F6,0 0 36px #2563EB,0 4px 12px rgba(0,0,0,0.95);',
  },
  {
    id: 'elegant',
    label: 'Minimal Clean',
    desc: 'Refined editorial subtitle inside a soft pill',
    previewStyle: {
      color: '#F8FAFC',
      fontWeight: 500,
      letterSpacing: '0.06em',
      backgroundColor: 'rgba(15, 23, 42, 0.72)',
      padding: '6px 14px',
      borderRadius: '10px',
      textShadow: '0 1px 4px rgba(0,0,0,0.6)',
    },
    shotstackStyle:
      'color:#F8FAFC;font-size:52px;font-weight:500;letter-spacing:3px;line-height:1.35;font-family:Helvetica,Arial,sans-serif;background:rgba(15,23,42,0.72);padding:20px 32px;border-radius:18px;text-shadow:0 2px 8px rgba(0,0,0,0.6);',
  },
  {
    id: 'fire',
    label: 'Fire Pop',
    desc: 'Golden yellow punch with warm dramatic drop shadow',
    previewStyle: {
      color: '#FDE047',
      fontWeight: 900,
      textTransform: 'uppercase',
      textShadow:
        '0 0 12px rgba(245,158,11,0.9), 2px 3px 0 #B91C1C, -1px -1px 0 #000',
    },
    shotstackStyle:
      'color:#FDE047;font-size:66px;font-weight:900;text-transform:uppercase;line-height:1.25;font-family:Arial Black,Impact,Arial,sans-serif;text-shadow:0 0 22px rgba(245,158,11,0.95),4px 6px 0 #B91C1C,-3px -3px 0 #000;',
  },
]

export function getStyleByUrl(url) {
  return STYLES.find((s) => s.url === url) || STYLES[0]
}

export function getMusicByUrl(url) {
  if (!url || url === 'none') return MUSIC.find((m) => m.id === 'none')
  return MUSIC.find((m) => m.url === url) || MUSIC[0]
}

export function getCaptionById(id) {
  return CAPTIONS.find((c) => c.id === id) || CAPTIONS[0]
}

export function getVoiceById(id) {
  return VOICES.find((v) => v.id === id) || VOICES[0]
}
