import { redirect } from 'next/navigation'
import { getCurrentUser, isOnboardingComplete } from '@/lib/auth'
import { getRecentUserDrops } from '@/lib/user-drop'
import { AppShell } from '@/components/app-shell'

function formatDate(date: Date) {
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
  })
}

export default async function HistoryPage() {
  const user = await getCurrentUser()
  if (!user) redirect('/auth/login')
  if (!isOnboardingComplete(user)) redirect('/onboarding')

  const history = await getRecentUserDrops(user.id, 90)

  return (
    <AppShell userEmail={user.email}>
      <header className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Drop history
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            All the Tech Drops you&apos;ve received so far.
          </p>
        </div>
      </header>

      {history.length === 0 ? (
        <p className="mt-6 text-sm text-zinc-500">
          You don&apos;t have any drops yet. Once you start getting daily
          drops, they&apos;ll show up here.
        </p>
      ) : (
        <div className="mt-6 space-y-4">
          {history.map((entry) => {
            const drop = entry.drop
            if (!drop) return null

            return (
              <article
                key={entry.id}
                className="rounded-2xl border border-zinc-800 bg-zinc-950/80 p-5"
              >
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
                      <span className="rounded-full border border-zinc-700 bg-zinc-950 px-3 py-1 text-[11px] font-medium text-zinc-300">
                        For: {drop.forContext}
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] text-zinc-500">
                    {formatDate(entry.scheduledFor)}
                  </span>
                </div>

                <h2 className="mt-3 text-lg font-semibold text-zinc-50">
                  {drop.title}
                </h2>

                {drop.summary && (
                  <p className="mt-2 text-sm text-zinc-300">
                    {drop.summary}
                  </p>
                )}
              </article>
            )
          })}
        </div>
      )}
    </AppShell>
  )
}
