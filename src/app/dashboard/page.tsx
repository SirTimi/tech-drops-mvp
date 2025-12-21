// src/app/dashboard/page.tsx
import { redirect } from 'next/navigation'
import { getCurrentUser, isOnboardingComplete } from '@/lib/auth'
import { getOrCreateTodayUserDrop, getRecentUserDrops } from '@/lib/user-drop'
import { RecentDrops } from '@/components/recent-drops'
import { AppShell } from '@/components/app-shell'

function formatDate(d: Date | null | undefined) {
  if (!d) return ''
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
  })
}

export default async function DashboardPage() {
  const user = await getCurrentUser()
  if (!user) redirect('/auth/login')
  if (!isOnboardingComplete(user)) redirect('/onboarding')

  const [userDrop, history] = await Promise.all([
    getOrCreateTodayUserDrop(user),
    getRecentUserDrops(user.id, 14),
  ])

  const drop = userDrop?.drop ?? null

  const historyWithoutTodayMain = userDrop
    ? history.filter((entry) => entry.id !== userDrop.id)
    : history

  const historyForClient = historyWithoutTodayMain.map((entry) => ({
    id: entry.id,
    scheduledFor: entry.scheduledFor.toISOString(),
    drop: entry.drop
      ? {
          id: entry.drop.id,
          title: entry.drop.title ?? '',
          topic: entry.drop.topic ?? '',
          level: entry.drop.level ?? '',
          forContext: entry.drop.forContext ?? '',
          summary: entry.drop.summary ?? '',
          whyItMatters: entry.drop.whyItMatters ?? '',
          analogy: entry.drop.analogy ?? '',
          example: entry.drop.example ?? '',
          takeaway: entry.drop.takeaway ?? '',
        }
      : null,
  }))

  return (
    <AppShell userEmail={user.email}>
      {/* Header */}
      <header className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Today&apos;s Tech Drop
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Signed in as{' '}
            <span className="font-medium text-amber-300">{user.email}</span>
            {user.role && (
              <>
                {' '}
                · for you as a{' '}
                <span className="font-medium text-zinc-200">
                  {user.role}
                </span>
              </>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
          {user.understandingLevel && (
            <span className="rounded-full border border-zinc-700 bg-zinc-950 px-3 py-1 capitalize">
              Reading level: {user.understandingLevel}
            </span>
          )}
          {user.timezone && (
            <span className="rounded-full border border-zinc-800 bg-zinc-950 px-3 py-1">
              TZ: {user.timezone}
            </span>
          )}
        </div>
      </header>

      {/* No drop state */}
      {!drop && (
        <div className="mt-8 rounded-2xl border border-dashed border-zinc-800 bg-zinc-950/60 p-6">
          <h2 className="text-sm font-semibold text-zinc-200">
            No drops available for you yet
          </h2>
          <p className="mt-2 text-sm text-zinc-400">
            You&apos;re fully set up, but there isn&apos;t a Tech Drop in the
            pool that matches your profile yet. As the system generates drops
            for you, they&apos;ll show up here.
          </p>
        </div>
      )}

      {/* Today’s drop */}
      {drop && (
        <section className="mt-8 space-y-4">
          <div className="rounded-2xl border border-zinc-800 bg-zinc-950/80 p-6 shadow-lg shadow-amber-500/10">
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-zinc-400">
              <div className="flex flex-wrap items-center gap-2">
                {drop.topic && (
                  <span className="rounded-full border border-amber-400/40 bg-amber-400/10 px-3 py-1 text-[11px] font-medium text-amber-200">
                    {drop.topic}
                  </span>
                )}
                {drop.level && (
                  <span className="rounded-full border border-zinc-700 bg-zinc-950 px-3 py-1 text-[11px] font-medium text-zinc-300 capitalize">
                    Level: {drop.level}
                  </span>
                )}
                {drop.forContext && (
                  <span className="rounded-full border border-zinc-800 bg-zinc-950 px-3 py-1 text-[11px] font-medium text-zinc-300">
                    For: {drop.forContext}
                  </span>
                )}
              </div>
              <span className="text-[11px] text-zinc-500">
                {formatDate(drop.publishedAt ?? drop.createdAt)}
              </span>
            </div>

            <h2 className="mt-4 text-xl font-semibold tracking-tight text-zinc-50">
              {drop.title}
            </h2>

            <p className="mt-2 text-sm text-zinc-300">{drop.summary}</p>

            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <div className="space-y-3">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-400">
                    Why this matters
                  </h3>
                  <p className="mt-1 text-sm text-zinc-300">
                    {drop.whyItMatters}
                  </p>
                </div>

                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-400">
                    Analogy
                  </h3>
                  <p className="mt-1 text-sm text-zinc-300">{drop.analogy}</p>
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-400">
                    Example
                  </h3>
                  <p className="mt-1 text-sm text-zinc-300">
                    {drop.example}
                  </p>
                </div>

                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-400">
                    One key takeaway
                  </h3>
                  <p className="mt-1 text-sm text-zinc-300">
                    {drop.takeaway}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Activity history */}
      {drop && (
        <section className="mt-10 border-t border-zinc-900 pt-6">
          <RecentDrops history={historyForClient} />
        </section>
      )}
    </AppShell>
  )
}
