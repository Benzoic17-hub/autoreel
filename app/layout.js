import './globals.css'

export const metadata = {
  title: 'AutoReel — AI Faceless Video Studio',
  description:
    'Generate scroll-stopping 9:16 faceless videos with AI scripts, studio narration, synced captions, and background music in minutes.',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased selection:bg-violet-200 selection:text-violet-950">
        {children}
      </body>
    </html>
  )
}
