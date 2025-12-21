// src/app/onboarding/page.tsx
'use client'

import { useState, FormEvent } from 'react'
import { useRouter } from 'next/navigation'

const ROLE_OPTIONS = [
  { value: 'founder', label: 'Founder' },
  { value: 'product', label: 'Product manager' },
  { value: 'designer', label: 'Designer' },
  { value: 'marketing', label: 'Marketing / growth' },
  { value: 'manager', label: 'Team lead / manager' },
  { value: 'student', label: 'Student' },
  { value: 'other', label: 'Other' },
]

const INTEREST_OPTIONS = [
  { value: 'ai', label: 'AI & LLMs' },
  { value: 'web-dev', label: 'Web / app development' },
  { value: 'product', label: 'Product & UX' },
  { value: 'startups', label: 'Startups & strategy' },
  { value: 'devtools', label: 'Dev tools & infra' },
  { value: 'cloud', label: 'Cloud & architecture' },
  { value: 'data', label: 'Data & analytics' },
  { value: 'career', label: 'Career & growth' },
]

const LEVEL_OPTIONS = [
  { value: 'beginner', label: 'Just getting started' },
  { value: 'intermediate', label: 'Comfortable but not deep' },
  { value: 'advanced', label: 'Very comfortable with technical detail' },
]

// For now we keep a small timezone list, defaulting to Africa/Lagos
const TIMEZONE_OPTIONS = [
  { value: 'Africa/Lagos', label: 'Africa / Lagos' },
  { value: 'UTC', label: 'UTC' },
  { value: 'Europe/London', label: 'Europe / London' },
  { value: 'America/New_York', label: 'America / New York' },
  { value: 'Asia/Dubai', label: 'Asia / Dubai' },
]

export default function OnboardingPage() {
  const router = useRouter()

  const [role, setRole] = useState<string>('')
  const [interests, setInterests] = useState<string[]>([])
  const [understandingLevel, setUnderstandingLevel] = useState<string>('')
  const [timezone, setTimezone] = useState<string>('Africa/Lagos')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function toggleInterest(value: string) {
    setInterests((prev) =>
      prev.includes(value)
        ? prev.filter((v) => v !== value)
        : [...prev, value],
    )
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      const res = await fetch('/api/onboarding', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role,
          interests,
          understandingLevel,
          timezone,
        }),
      })

      const data = await res.json().catch(() => null)

      if (!res.ok) {
        throw new Error(data?.message || 'Failed to save preferences')
      }

      router.push('/dashboard')
    } catch (err: any) {
      setError(err?.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-black text-zinc-100">
      <div className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center px-4 py-10">
        <h1 className="text-2xl font-semibold tracking-tight">
          Tune your Tech Drops
        </h1>
        <p className="mt-2 text-sm text-zinc-400">
          We&apos;ll use this to choose better daily drops for you. Takes
          about 30 seconds.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-6">
          {/* Role */}
          <section>
            <h2 className="text-sm font-medium text-zinc-200">
              I mostly identify as…
            </h2>
            <p className="mt-1 text-xs text-zinc-500">
              Pick the one that best describes how you relate to tech right now.
            </p>

            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {ROLE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setRole(opt.value)}
                  className={`rounded-xl border px-3 py-2 text-left text-xs transition ${
                    role === opt.value
                      ? 'border-amber-400 bg-amber-400/10 text-amber-200'
                      : 'border-zinc-800 bg-zinc-950 text-zinc-300 hover:border-zinc-700'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </section>

          {/* Interests */}
          <section>
            <h2 className="text-sm font-medium text-zinc-200">
              Topics you care about
            </h2>
            <p className="mt-1 text-xs text-zinc-500">
              We&apos;ll prioritise drops that touch these areas.
            </p>

            <div className="mt-3 flex flex-wrap gap-2">
              {INTEREST_OPTIONS.map((opt) => {
                const active = interests.includes(opt.value)
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => toggleInterest(opt.value)}
                    className={`rounded-full border px-3 py-1 text-xs transition ${
                      active
                        ? 'border-amber-400 bg-amber-400/10 text-amber-200'
                        : 'border-zinc-800 bg-zinc-950 text-zinc-300 hover:border-zinc-700'
                    }`}
                  >
                    {opt.label}
                  </button>
                )
              })}
            </div>
          </section>

          {/* Understanding level */}
          <section>
            <h2 className="text-sm font-medium text-zinc-200">
              How deep should we go?
            </h2>
            <p className="mt-1 text-xs text-zinc-500">
              This controls how technical the daily drops feel.
            </p>

            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              {LEVEL_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setUnderstandingLevel(opt.value)}
                  className={`rounded-xl border px-3 py-2 text-left text-xs transition ${
                    understandingLevel === opt.value
                      ? 'border-amber-400 bg-amber-400/10 text-amber-200'
                      : 'border-zinc-800 bg-zinc-950 text-zinc-300 hover:border-zinc-700'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </section>

          {/* Timezone */}
          <section>
            <h2 className="text-sm font-medium text-zinc-200">
              When should your drop land?
            </h2>
            <p className="mt-1 text-xs text-zinc-500">
              We aim for around 8am in your timezone.
            </p>

            <div className="mt-3">
              <select
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-amber-400"
              >
                {TIMEZONE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </section>

          {error && (
            <p className="text-xs font-medium text-red-400">{error}</p>
          )}

          <button
            type="submit"
            disabled={
              loading || !role || !understandingLevel || !timezone
            }
            className="w-full rounded-xl bg-amber-400 px-3 py-2 text-sm font-medium text-black shadow-lg shadow-amber-500/30 hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {loading ? 'Saving…' : 'Save and continue'}
          </button>
        </form>
      </div>
    </main>
  )
}
