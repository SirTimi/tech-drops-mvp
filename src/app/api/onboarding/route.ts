// src/app/api/onboarding/route.ts
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'

export async function PATCH(req: Request) {
  try {
    const user = await getCurrentUser()

    if (!user) {
      return NextResponse.json(
        { ok: false, message: 'Unauthorized' },
        { status: 401 },
      )
    }

    const body = await req.json()

    const {
      role,
      interests,
      understandingLevel,
      timezone,
    }: {
      role?: string
      interests?: string[]
      understandingLevel?: string
      timezone?: string
    } = body

    // Basic validation
    if (!role || !understandingLevel || !timezone) {
      return NextResponse.json(
        {
          ok: false,
          message: 'Role, understanding level and timezone are required',
        },
        { status: 400 },
      )
    }

    const interestsString =
      interests && interests.length > 0 ? interests.join(',') : null

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        role,
        understandingLevel,
        timezone,
        interests: interestsString,
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        understandingLevel: true,
        interests: true,
        timezone: true,
      },
    })

    return NextResponse.json({ ok: true, user: updated })
  } catch (error) {
    console.error('Onboarding update error:', error)
    return NextResponse.json(
      { ok: false, message: 'Server error' },
      { status: 500 },
    )
  }
}
