// src/app/api/auth/signup/route.ts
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
      name,
    }: {
      email?: string
      password?: string
      name?: string
    } = body

    if (!email || !password) {
      return NextResponse.json(
        { ok: false, message: 'Email and password are required' },
        { status: 400 },
      )
    }

    const normalizedEmail = email.trim().toLowerCase()

    if (password.length < 6) {
      return NextResponse.json(
        { ok: false, message: 'Password must be at least 6 characters' },
        { status: 400 },
      )
    }

    const existing = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    })

    if (existing) {
      return NextResponse.json(
        { ok: false, message: 'An account with this email already exists' },
        { status: 400 },
      )
    }

    const passwordHash = await bcrypt.hash(password, 10)

    const user = await prisma.user.create({
      data: {
        email: normalizedEmail,
        passwordHash,
        name: name?.trim() || null,
      },
      select: {
        id: true,
        email: true,
        name: true,
      },
    })

    const token = createAuthToken(user.id)

    const res = NextResponse.json({ ok: true, user })

    // Set session cookie on the response
    res.cookies.set(AUTH_COOKIE_NAME, token, sessionCookieOptions)

    return res
  } catch (error) {
    console.error('Signup error:', error)
    return NextResponse.json(
      { ok: false, message: 'Server error' },
      { status: 500 },
    )
  }
}
