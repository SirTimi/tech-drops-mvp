'use client'

import type { ReactNode } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

type AppShellProps = {
  children: ReactNode
  userEmail?: string | null
}

const navItems = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/history', label: 'History' },
  { href: '/settings', label: 'Settings' },
]

export function AppShell({ children, userEmail }: AppShellProps) {
  const pathname = usePathname()

  return (
    <div className="flex min-h-screen bg-black text-zinc-100">
      {/* Sidebar */}
      <aside className="hidden w-60 flex-col justify-between border-r border-zinc-900 bg-zinc-950/90 px-4 py-6 md:flex">
        <div className="space-y-6">
          {/* Brand */}
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-amber-400/10 px-3 py-1">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              <span className="text-[11px] font-medium text-amber-200">
                Tech Drops
              </span>
            </div>
            <p className="text-xs text-zinc-500">
              One high-signal tech drop, tailored to you.
            </p>
          </div>

          {/* Nav */}
          <nav className="space-y-1 text-sm">
            {navItems.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href !== '/dashboard' && pathname?.startsWith(item.href))

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={[
                    'flex items-center justify-between rounded-lg px-3 py-2 transition',
                    isActive
                      ? 'bg-amber-400/10 text-amber-200 border border-amber-400/40'
                      : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100 border border-transparent',
                  ].join(' ')}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-300" />
                  )}
                </Link>
              )
            })}
          </nav>
        </div>

        {/* User mini-card */}
        <div className="flex items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-900 text-xs font-semibold text-amber-200">
            {userEmail ? userEmail[0]?.toUpperCase() : 'U'}
          </div>
          <div className="flex-1">
            <p className="truncate text-xs font-medium text-zinc-100">
              {userEmail ?? 'Logged in'}
            </p>
            <p className="text-[11px] text-zinc-500">Signed in</p>
          </div>
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="fixed inset-x-0 top-0 z-20 flex items-center justify-between border-b border-zinc-900 bg-black/90 px-4 py-3 text-xs text-zinc-300 md:hidden">
        <span className="font-semibold text-amber-300">Tech Drops</span>
        <span className="truncate text-[11px] text-zinc-500">
          {userEmail ?? ''}
        </span>
      </div>

      {/* Main content */}
      <main className="flex-1">
        <div className="mx-auto max-w-4xl px-4 pb-10 pt-16 md:pt-10">
          {children}
        </div>
      </main>
    </div>
  )
}
