'use client'

import { useMemo, useState } from 'react'

type HistoryDrop = {
  id: string
  title: string
  topic: string
  level: string
  forContext: string
  summary: string
  whyItMatters: string
  analogy: string
  example: string
  takeaway: string
}

type HistoryEntry = {
  id: string
  scheduledFor: string // ISO string
  drop: HistoryDrop | null
}

type Props = {
  history: HistoryEntry[]
}

function formatDate(dateStr: string) {
  const d = new Date(dateStr)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
  })
}

export function RecentDrops({ history }: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(
    history[0]?.id ?? null,
  )

  const selected = useMemo(
    () => history.find((h) => h.id === selectedId) ?? null,
    [history, selectedId],
  )

  return (
    <div className="space-y-4">
      <div className="flex items-baseline justify-between gap-2">
  <div>
    <h2 className="text-sm font-semibold text-zinc-200">
      Recent drops
    </h2>
    <p className="mt-1 text-xs text-zinc-500">
      Your last few drops, most recent first. Click any card to view
      the full breakdown.
    </p>
  </div>
  <a
    href="/history"
    className="text-[11px] text-zinc-500 hover:text-amber-300"
  >
    View all →
  </a>
</div>


      {history.length === 0 ? (
        <p className="mt-3 text-xs text-zinc-500">
          You don&apos;t have any previous drops yet. As you keep using Tech
          Drops, they&apos;ll show up here.
        </p>
      ) : (
        <div className="grid gap-3 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1.7fr)]">
          {/* Left: list */}
          <ul className="space-y-2">
            {history.map((entry) => {
              const isActive = entry.id === selectedId
              const d = entry.drop

              return (
                <li key={entry.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(entry.id)}
                    className={[
                      'flex w-full items-start justify-between gap-3 rounded-xl border px-4 py-3 text-left transition',
                      isActive
                        ? 'border-amber-400/70 bg-amber-400/5 shadow shadow-amber-500/20'
                        : 'border-zinc-800 bg-zinc-950/60 hover:border-zinc-700 hover:bg-zinc-900/60',
                    ].join(' ')}
                  >
                    <div className="flex-1">
                      <p className="text-[11px] text-zinc-500">
                        {formatDate(entry.scheduledFor)}
                      </p>
                      <p className="mt-1 text-sm font-medium text-zinc-100 line-clamp-1">
                        {d?.title || 'Untitled drop'}
                      </p>
                      {d?.topic && (
                        <p className="mt-0.5 text-xs text-zinc-500">
                          Topic:{' '}
                          <span className="text-zinc-300">{d.topic}</span>
                        </p>
                      )}
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      {d?.level && (
                        <span className="rounded-full border border-zinc-700 bg-zinc-950 px-2 py-0.5 text-[10px] text-zinc-300 capitalize">
                          {d.level}
                        </span>
                      )}
                      {d?.forContext && (
                        <span className="rounded-full border border-zinc-700 bg-zinc-950 px-2 py-0.5 text-[10px] text-zinc-300">
                          {d.forContext}
                        </span>
                      )}
                    </div>
                  </button>
                </li>
              )
            })}
          </ul>

          {/* Right: details */}
          <div className="hidden rounded-2xl border border-zinc-800 bg-zinc-950/70 p-4 md:block">
            {!selected || !selected.drop ? (
              <div className="flex h-full items-center justify-center text-xs text-zinc-500">
                Select a drop on the left to see its full details.
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] text-zinc-500">
                      {formatDate(selected.scheduledFor)}
                    </p>
                    <h3 className="mt-1 text-sm font-semibold text-zinc-100">
                      {selected.drop.title}
                    </h3>
                  </div>
                  <div className="flex flex-wrap justify-end gap-1 text-[10px]">
                    {selected.drop.topic && (
                      <span className="rounded-full border border-amber-400/40 bg-amber-400/10 px-2 py-0.5 text-amber-200">
                        {selected.drop.topic}
                      </span>
                    )}
                    {selected.drop.level && (
                      <span className="rounded-full border border-zinc-700 bg-zinc-950 px-2 py-0.5 text-zinc-300 capitalize">
                        {selected.drop.level}
                      </span>
                    )}
                    {selected.drop.forContext && (
                      <span className="rounded-full border border-zinc-700 bg-zinc-950 px-2 py-0.5 text-zinc-300">
                        {selected.drop.forContext}
                      </span>
                    )}
                  </div>
                </div>

                {selected.drop.summary && (
                  <div>
                    <h4 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-amber-400">
                      Summary
                    </h4>
                    <p className="mt-1 text-xs text-zinc-300">
                      {selected.drop.summary}
                    </p>
                  </div>
                )}

                {selected.drop.whyItMatters && (
                  <div>
                    <h4 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-amber-400">
                      Why this matters
                    </h4>
                    <p className="mt-1 text-xs text-zinc-300">
                      {selected.drop.whyItMatters}
                    </p>
                  </div>
                )}

                {selected.drop.analogy && (
                  <div>
                    <h4 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-amber-400">
                      Analogy
                    </h4>
                    <p className="mt-1 text-xs text-zinc-300">
                      {selected.drop.analogy}
                    </p>
                  </div>
                )}

                {selected.drop.example && (
                  <div>
                    <h4 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-amber-400">
                      Example
                    </h4>
                    <p className="mt-1 text-xs text-zinc-300">
                      {selected.drop.example}
                    </p>
                  </div>
                )}

                {selected.drop.takeaway && (
                  <div>
                    <h4 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-amber-400">
                      One key takeaway
                    </h4>
                    <p className="mt-1 text-xs text-zinc-300">
                      {selected.drop.takeaway}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Mobile fallback: selected details under list */}
          {selected && selected.drop && (
            <div className="mt-3 rounded-2xl border border-zinc-800 bg-zinc-950/70 p-4 md:hidden">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] text-zinc-500">
                    {formatDate(selected.scheduledFor)}
                  </p>
                  <h3 className="mt-1 text-sm font-semibold text-zinc-100">
                    {selected.drop.title}
                  </h3>
                </div>
                <div className="flex flex-wrap justify-end gap-1 text-[10px]">
                  {selected.drop.topic && (
                    <span className="rounded-full border border-amber-400/40 bg-amber-400/10 px-2 py-0.5 text-amber-200">
                      {selected.drop.topic}
                    </span>
                  )}
                  {selected.drop.level && (
                    <span className="rounded-full border border-zinc-700 bg-zinc-950 px-2 py-0.5 text-zinc-300 capitalize">
                      {selected.drop.level}
                    </span>
                  )}
                  {selected.drop.forContext && (
                    <span className="rounded-full border border-zinc-700 bg-zinc-950 px-2 py-0.5 text-zinc-300">
                      {selected.drop.forContext}
                    </span>
                  )}
                </div>
              </div>

              {selected.drop.summary && (
                <div className="mt-3 space-y-2">
                  <div>
                    <h4 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-amber-400">
                      Summary
                    </h4>
                    <p className="mt-1 text-xs text-zinc-300">
                      {selected.drop.summary}
                    </p>
                  </div>
                  {selected.drop.whyItMatters && (
                    <div>
                      <h4 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-amber-400">
                        Why this matters
                      </h4>
                      <p className="mt-1 text-xs text-zinc-300">
                        {selected.drop.whyItMatters}
                      </p>
                    </div>
                  )}
                  {selected.drop.takeaway && (
                    <div>
                      <h4 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-amber-400">
                        One key takeaway
                      </h4>
                      <p className="mt-1 text-xs text-zinc-300">
                        {selected.drop.takeaway}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
