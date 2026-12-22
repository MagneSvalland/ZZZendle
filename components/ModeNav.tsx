'use client'

import { GAME, IS_WUWA } from '@/lib/game'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const MODES = [
  { label: 'Classic', icon: '🎮', href: '/' },
  { label: 'Quote',   icon: '💬', href: '/quote' },
  { label: 'Emoji',   icon: '😀', href: '/emoji' },
  { label: 'Splash',  icon: '🖼️', href: '/splash' },
  { label: 'Endless', icon: '♾️', href: '/endless' },
]

// WuWa's line icons, drawn on a 24x24 grid.
const LINE_ICONS: Record<string, React.ReactNode> = {
  Classic: <><path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4z" /><path d="m16.5 13 3.5 3.5-3.5 3.5-3.5-3.5z" fill="currentColor" /></>,
  Quote: <path d="M4 5h16v11h-9l-5 4v-4H4zM8.5 9.5h7M8.5 12.5h4" />,
  Emoji: <><circle cx="12" cy="12" r="9" /><path d="M8 14a4.5 4.5 0 0 0 8 0M9 9v.5M15 9v.5" /></>,
  Splash: <><path d="M3 5h18v14H3zM3 16l5-5 5 5 3-3 5 4" /><circle cx="16" cy="9" r="1" /></>,
  Endless: <path d="M12 12C9.5 8.5 8 7.5 6.5 7.5a4.5 4.5 0 0 0 0 9C8 16.5 9.5 15.5 12 12s4-4.5 5.5-4.5a4.5 4.5 0 0 1 0 9C16 16.5 14.5 15.5 12 12z" />,
}

export default function ModeNav() {
  const pathname = usePathname()

  return (
    <nav className="mode-nav flex gap-1.5 flex-wrap justify-center rounded-xl bg-zinc-900/70 border border-zinc-700/40 p-1.5 backdrop-blur-sm">
      {MODES.map(({ label, icon, href }) => {
        const active = pathname === href
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? 'page' : undefined}
            className={`
              flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-semibold
              transition-all duration-200
              ${active
                ? 'bg-yellow-500/12 text-yellow-300 border border-yellow-400/35 shadow-[0_0_12px_rgb(var(--glow)/0.15),inset_0_0_8px_rgb(var(--glow)/0.04)]'
                : 'text-zinc-500 hover:text-zinc-200 hover:bg-zinc-700/50 border border-transparent hover:border-zinc-600/40 hover:shadow-[0_0_8px_rgb(var(--glow)/0.06)]'
              }
            `}
          >
            {IS_WUWA ? (
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-[1.15em] w-[1.15em] shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                {LINE_ICONS[label]}
              </svg>
            ) : (
              <span className="text-base leading-none">{icon}</span>
            )}
            <span>{label}</span>
          </Link>
        )
      })}
    </nav>
  )
}
