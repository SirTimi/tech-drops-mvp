// src/app/api/settings/route.ts
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'

export async function PATCH(req: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json().catch(() => ({}))

    const {
      name,
      role,
      understandingLevel,
      interests,
      timezone,
    }: {
      name?: string
      role?: string
      understandingLevel?: string
      interests?: string
      timezone?: string
    } = body

    // Optional: basic guards
    const allowedRoles = ['developer', 'founder', 'product', 'designer', 'student', 'other']
    const allowedLevels = ['beginner', 'intermediate', 'advanced']

    const data: any = {}

    if (typeof name === 'string') data.name = name.trim() || null

    if (typeof role === 'string') {
      const trimmed = role.trim()
      data.role = trimmed && allowedRoles.includes(trimmed) ? trimmed : trimmed || null
    }

    if (typeof understandingLevel === 'string') {
      const trimmed = understandingLevel.trim()
      data.understandingLevel =
        trimmed && allowedLevels.includes(trimmed) ? trimmed : trimmed || null
    }

    if (typeof interests === 'string') {
      data.interests = interests.trim() || null
    }

    if (typeof timezone === 'string') {
      data.timezone = timezone.trim() || null
    }

    if (Object.keys(data).length === 0) {
      return NextResponse.json({ message: 'No valid fields to update' }, { status: 400 })
    }

    const updated = await prisma.user.update({
      where: { id: user.id },
      data,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        understandingLevel: true,
        interests: true,
        timezone: true,
        createdAt: true,
        updatedAt: true,
      },
    })

    return NextResponse.json({ user: updated })
  } catch (err) {
    console.error('Settings update error:', err)
    return NextResponse.json(
      { message: 'Failed to update settings' },
      { status: 500 },
    )
  }
}
