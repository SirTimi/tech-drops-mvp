// src/app/auth/login/page.tsx
'use client'

import { useState, FormEvent } from 'react'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const formData = new FormData(e.currentTarget)
    const payload = {
      email: formData.get('email')?.toString().trim() || '',
      password: formData.get('password')?.toString() || '',
    }

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const data = await res.json().catch(() => null)

      if (!res.ok) {
        throw new Error(data?.message || 'Failed to log in')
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
      <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4">
        <h1 className="text-2xl font-semibold tracking-tight">Log in</h1>
        <p className="mt-2 text-sm text-zinc-400">
          Log back in to see your Tech Drops.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="text-xs font-medium text-zinc-300">
              Email
            </label>
            <input
              name="email"
              type="email"
              required
              className="mt-1 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm outline-none focus:border-amber-400"
              placeholder="you@company.com"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-zinc-300">
              Password
            </label>
            <input
              name="password"
              type="password"
              required
              className="mt-1 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm outline-none focus:border-amber-400"
            />
          </div>

          {error && (
            <p className="text-xs font-medium text-red-400">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-amber-400 px-3 py-2 text-sm font-medium text-black shadow-lg shadow-amber-500/30 hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {loading ? 'Logging in…' : 'Log in'}
          </button>

          <p className="text-xs text-zinc-500">
            No account yet?{' '}
            <button
              type="button"
              onClick={() => router.push('/auth/signup')}
              className="text-amber-300 hover:underline"
            >
              Create one
            </button>
          </p>
        </form>
      </div>
    </main>
  )
}
