// src/app/settings/page.tsx
import { redirect } from 'next/navigation'
import { getCurrentUser, isOnboardingComplete } from '@/lib/auth'
import { SettingsForm } from '@/components/settings-form'
import { AppShell } from '@/components/app-shell'

export default async function SettingsPage() {
  const user = await getCurrentUser()
  if (!user) redirect('/auth/login')
  if (!isOnboardingComplete(user)) redirect('/onboarding')

  const safeUser = {
    id: user.id,
    email: user.email,
    name: user.name ?? null,
    role: user.role ?? null,
    understandingLevel: user.understandingLevel ?? null,
    interests: user.interests ?? null,
    timezone: user.timezone ?? null,
  }

  return (
    <AppShell userEmail={user.email}>
      <header className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Settings
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Tune how Tech Drops thinks about you so we can send better
            explanations.
          </p>
        </div>
      </header>

      <SettingsForm user={safeUser} />
    </AppShell>
  )
}
