// src/app/api/auth/logout/route.ts
import { NextResponse } from 'next/server'
import { AUTH_COOKIE_NAME, sessionCookieOptions } from '@/lib/auth'

export async function POST() {
  const res = NextResponse.json({ ok: true })

  // Clear cookie by setting maxAge 0
  res.cookies.set(AUTH_COOKIE_NAME, '', {
    ...sessionCookieOptions,
    maxAge: 0,
  })

  return res
}
