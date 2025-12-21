// src/lib/auth.ts
import jwt from 'jsonwebtoken'
import { cookies } from 'next/headers'
import { prisma } from './prisma'
import type { User } from '@/generated/prisma/client'

export const AUTH_COOKIE_NAME = 'td_session'

const AUTH_SECRET = process.env.AUTH_SECRET

if (!AUTH_SECRET) {
  throw new Error('AUTH_SECRET is not set in environment variables')
}

type JwtPayload = {
  userId: string
}

export const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
  maxAge: 7 * 24 * 60 * 60, // 7 days
}

export function createAuthToken(userId: string) {
  const token = jwt.sign({ userId } as JwtPayload, AUTH_SECRET, {
    expiresIn: '7d',
  })
  return token
}

// Simple check to see if onboarding is completed
export function isOnboardingComplete(user: User) {
  return (
    !!user.role &&
    !!user.understandingLevel &&
    !!user.interests &&
    !!user.timezone
  )
}

// Read current user in server context (route handler / server component)
export async function getCurrentUser() {
  const cookieStore = await cookies()
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value

  if (!token) return null

  try {
    const decoded = jwt.verify(token, AUTH_SECRET) as JwtPayload
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
    })
    return user
  } catch {
    return null
  }
}
