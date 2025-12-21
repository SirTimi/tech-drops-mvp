'use client'

import { useState, FormEvent } from 'react'

type SettingsUser = {
  id: string
  email: string
  name: string | null
  role: string | null
  understandingLevel: string | null
  interests: string | null
  timezone: string | null
}

type Props = {
  user: SettingsUser
}

type Status = 'idle' | 'saving' | 'success' | 'error'

export function SettingsForm({ user }: Props) {
  const [name, setName] = useState(user.name ?? '')
  const [role, setRole] = useState(user.role ?? '')
  const [level, setLevel] = useState(user.understandingLevel ?? '')
  const [interests, setInterests] = useState(user.interests ?? '')
  const [timezone, setTimezone] = useState(user.timezone ?? 'Africa/Lagos')

  const [status, setStatus] = useState<Status>('idle')
  const [error, setError] = useState<string | null>(null)

  const isSaving = status === 'saving'

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setStatus('saving')
    setError(null)

    try {
      const res = await fetch('/api/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          role,
          understandingLevel: level,
          interests,
          timezone,
        }),
      })

      const data = await res.json().catch(() => ({} as any))

      if (!res.ok) {
        throw new Error(data?.message || 'Failed to save settings')
      }

      setStatus('success')
    } catch (err: any) {
      console.error('Settings save error:', err)
      setStatus('error')
      setError(err?.message || 'Something went wrong. Please try again.')
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-6 space-y-6 rounded-2xl border border-zinc-800 bg-zinc-950/70 p-6"
    >
      {/* Account */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-zinc-100">Account</h2>
        <p className="text-xs text-zinc-500">
          Update the basics about you. This helps Tech Drops tune the examples
          and language.
        </p>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1">
            <label className="block text-xs font-medium text-zinc-400">
              Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="w-full rounded-lg border border-zinc-800 bg-black/60 px-3 py-2 text-sm text-zinc-100 outline-none placeholder:text-zinc-500 focus:border-amber-400"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-medium text-zinc-400">
              Email
            </label>
            <input
              type="email"
              value={user.email}
              disabled
              className="w-full rounded-lg border border-zinc-900 bg-zinc-950 px-3 py-2 text-sm text-zinc-500"
            />
          </div>
        </div>
      </section>

      {/* Role + level */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-zinc-100">
          How should we aim the drops?
        </h2>
        <p className="text-xs text-zinc-500">
          Tell us what you do and how comfortable you are with tech so we can
          pick the right examples and depth.
        </p>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1">
            <label className="block text-xs font-medium text-zinc-400">
              Your role
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full rounded-lg border border-zinc-800 bg-black/60 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-amber-400"
            >
              <option value="">Choose your role</option>
              <option value="developer">Developer</option>
              <option value="founder">Founder</option>
              <option value="product">Product person</option>
              <option value="designer">Designer</option>
              <option value="student">Student</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-medium text-zinc-400">
              Tech comfort level
            </label>
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              className="w-full rounded-lg border border-zinc-800 bg-black/60 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-amber-400"
            >
              <option value="">Choose a level</option>
              <option value="beginner">Beginner – explain from first principles</option>
              <option value="intermediate">
                Intermediate – I know the basics, give me use-cases
              </option>
              <option value="advanced">
                Advanced – skip the basics, focus on implications
              </option>
            </select>
          </div>
        </div>

        <div className="space-y-1">
          <label className="block text-xs font-medium text-zinc-400">
            What are you most interested in?
          </label>
          <textarea
            value={interests}
            onChange={(e) => setInterests(e.target.value)}
            rows={3}
            placeholder="e.g. AI, web dev, startups, dev tooling, solo building..."
            className="w-full rounded-lg border border-zinc-800 bg-black/60 px-3 py-2 text-sm text-zinc-100 outline-none placeholder:text-zinc-500 focus:border-amber-400"
          />
          <p className="text-[11px] text-zinc-500">
            This guides the topics we pick first when generating drops.
          </p>
        </div>
      </section>

      {/* Timezone */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-zinc-100">Delivery</h2>
        <p className="text-xs text-zinc-500">
          We&apos;ll use your timezone later when we send drops by email.
        </p>

        <div className="space-y-1">
          <label className="block text-xs font-medium text-zinc-400">
            Timezone
          </label>
          <select
            value={timezone}
            onChange={(e) => setTimezone(e.target.value)}
            className="w-full rounded-lg border border-zinc-800 bg-black/60 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-amber-400"
          >
            <option value="">Select your timezone</option>
            <option value="Africa/Lagos">Africa / Lagos</option>
            <option value="Europe/London">Europe / London</option>
            <option value="America/New_York">America / New York</option>
            <option value="America/Los_Angeles">America / Los Angeles</option>
            <option value="Asia/Dubai">Asia / Dubai</option>
            <option value="Asia/Singapore">Asia / Singapore</option>
          </select>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-900 pt-4">
        <button
          type="submit"
          disabled={isSaving}
          className="rounded-xl bg-amber-400 px-4 py-2 text-sm font-medium text-black shadow-lg shadow-amber-500/30 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isSaving ? 'Saving…' : 'Save changes'}
        </button>

        <div className="min-h-[1.25rem] text-xs">
          {status === 'success' && (
            <span className="text-emerald-400">
              Settings saved. Future drops will use your new profile.
            </span>
          )}
          {status === 'error' && error && (
            <span className="text-red-400">{error}</span>
          )}
        </div>
      </div>
    </form>
  )
}
