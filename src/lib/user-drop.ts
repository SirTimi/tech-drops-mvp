// src/lib/user-drop.ts
import { prisma } from './prisma'
import type { User } from '@/generated/prisma/client'
import { generateDropForUserProfile } from './ai-drop'
import { randomUUID } from 'crypto'

type UserDropRow = {
  id: string
  userId: string
  dropId: string
  scheduledFor: Date
  deliveredAt: Date | null
  readAt: Date | null
  channel: string | null
}

function startOfTodayUtc() {
  const now = new Date()
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()))
}

async function findUserDropForDate(userId: string, date: Date): Promise<UserDropRow | null> {
  const rows = await prisma.$queryRaw<UserDropRow[]>`
    SELECT "id", "userId", "dropId", "scheduledFor", "deliveredAt", "readAt", "channel"
    FROM "UserDrop"
    WHERE "userId" = ${userId} AND "scheduledFor" = ${date}
    ORDER BY "scheduledFor" DESC
    LIMIT 1;
  `

  return rows[0] ?? null
}

async function findUserDropHistory(userId: string, limit: number): Promise<UserDropRow[]> {
  const rows = await prisma.$queryRaw<UserDropRow[]>`
    SELECT "id", "userId", "dropId", "scheduledFor", "deliveredAt", "readAt", "channel"
    FROM "UserDrop"
    WHERE "userId" = ${userId}
    ORDER BY "scheduledFor" DESC
    LIMIT ${limit};
  `

  return rows
}

async function createUserDropForDate(params: {
  userId: string
  dropId: string
  date: Date
  channel: string
}): Promise<UserDropRow> {
  const id = randomUUID()
  const now = new Date()

  await prisma.$executeRaw`
    INSERT INTO "UserDrop" ("id", "userId", "dropId", "scheduledFor", "deliveredAt", "readAt", "channel")
    VALUES (${id}, ${params.userId}, ${params.dropId}, ${params.date}, ${now}, NULL, ${params.channel});
  `

  const rows = await prisma.$queryRaw<UserDropRow[]>`
    SELECT "id", "userId", "dropId", "scheduledFor", "deliveredAt", "readAt", "channel"
    FROM "UserDrop"
    WHERE "id" = ${id}
    LIMIT 1;
  `

  if (!rows[0]) {
    throw new Error('Failed to create UserDrop row')
  }

  return rows[0]
}

export async function getOrCreateTodayUserDrop(user: User) {
  const today = startOfTodayUtc()

  // 1. Check if today's drop already exists for this user
  let userDropRow = await findUserDropForDate(user.id, today)

  // 2. If it exists, attach the Drop and return
  if (userDropRow) {
    const drop = await prisma.drop.findUnique({
      where: { id: userDropRow.dropId },
    })

    if (!drop) {
      // Data inconsistent but don't crash the app
      return null
    }

    return {
      ...userDropRow,
      drop,
    }
  }

  // 3. Get IDs of drops this user has already seen
  const seenRows = await findUserDropHistory(user.id, 365)
  const seenDropIds = Array.from(new Set(seenRows.map((r) => r.dropId)))

  const roleContext = user.role ?? 'any'
  const level = user.understandingLevel ?? null

  const levelFilter =
    level != null
      ? {
          OR: [
            { level: null },
            { level },
          ],
        }
      : undefined

  // 4. Try to pick a suitable Drop from the existing pool
  let candidate = await prisma.drop.findFirst({
    where: {
      publishedAt: { not: null },
      id: { notIn: seenDropIds },
      OR: [
        { forContext: null },
        { forContext: 'any' },
        { forContext: roleContext },
      ],
      ...(levelFilter ? { AND: levelFilter } : {}),
    },
    orderBy: {
      publishedAt: 'desc',
    },
  })

  // 5. If no candidate found, generate a fresh drop using AI
  if (!candidate) {
    candidate = await generateDropForUserProfile(user)
  }

  // 6. Create today's UserDrop row via raw SQL
  userDropRow = await createUserDropForDate({
    userId: user.id,
    dropId: candidate.id,
    date: today,
    channel: 'app',
  })

  return {
    ...userDropRow,
    drop: candidate,
  }
}

export async function getRecentUserDrops(userId: string, limit = 14) {
  const rows = await findUserDropHistory(userId, limit)

  if (rows.length === 0) return []

  const dropIds = Array.from(new Set(rows.map((r) => r.dropId)))

  const drops = await prisma.drop.findMany({
    where: {
      id: { in: dropIds },
    },
  })

  const dropMap = new Map(drops.map((d) => [d.id, d]))

  return rows.map((row) => ({
    ...row,
    drop: dropMap.get(row.dropId) ?? null,
  }))
}
