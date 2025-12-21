// src/app/api/auth/login/route.ts
import { NextResponse } from 'next/server'
import bcrypt from 'bcrypt'
import { prisma } from '@/lib/prisma'
import {
  AUTH_COOKIE_NAME,
  createAuthToken,
  sessionCookieOptions,
} from '@/lib/auth'

export async function POST(req: Request) {
  try {
    const body = await req.json()

    const {
      email,
      password,
    }: {
      email?: string
      password?: string
    } = body

    if (!email || !password) {
      return NextResponse.json(
        { ok: false, message: 'Email and password are required' },
        { status: 400 },
      )
    }

    const normalizedEmail = email.trim().toLowerCase()

    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    })

    if (!user) {
      return NextResponse.json(
        { ok: false, message: 'Invalid email or password' },
        { status: 400 },
      )
    }

    const valid = await bcrypt.compare(password, user.passwordHash)

    if (!valid) {
      return NextResponse.json(
        { ok: false, message: 'Invalid email or password' },
        { status: 400 },
      )
    }

    const token = createAuthToken(user.id)

    const res = NextResponse.json({
      ok: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
    })

    res.cookies.set(AUTH_COOKIE_NAME, token, sessionCookieOptions)

    return res
  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json(
      { ok: false, message: 'Server error' },
      { status: 500 },
    )
  }
}
