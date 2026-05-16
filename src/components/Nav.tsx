'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const links = [
  { href: '/',         label: 'Home',     emoji: '🏠' },
  { href: '/timeline', label: 'Timeline', emoji: '📖' },
  { href: '/random',   label: 'Surprise', emoji: '🎲' },
]

export default function Nav() {
  const pathname = usePathname()

  return (
    <nav className="sticky top-0 z-50 backdrop-blur-md bg-white/70 border-b border-gray-100 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link
          href="/"
          className="font-bold text-xl text-gray-800"
          style={{ fontFamily: 'var(--font-caveat)' }}
        >
          S &amp; A 💕
        </Link>

        <div className="flex gap-1">
          {links.map((l) => {
            const active = pathname === l.href
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                  active
                    ? 'bg-[#FF6B6B] text-white shadow'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <span>{l.emoji}</span>
                <span className="hidden sm:inline">{l.label}</span>
              </Link>
            )
          })}
        </div>
      </div>
    </nav>
  )
}
