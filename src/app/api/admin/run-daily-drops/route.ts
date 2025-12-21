// src/app/api/admin/run-daily-drops/route.ts
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getOrCreateTodayUserDrop } from '@/lib/user-drop'
import { sendDropEmail } from '@/lib/send-drop-email'

export const runtime = 'nodejs' // needed so nodemailer works

export async function POST(req: Request) {
  try {
    const auth = req.headers.get('authorization')
    const expected = `Bearer ${process.env.CRON_SECRET}`

    if (!auth || auth !== expected) {
      return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 })
    }

    // pull "onboarded" users — we treat having an understandingLevel as onboarded
    const users = await prisma.user.findMany({
      where: {
        understandingLevel: {
          not: null,
        },
      },
    })

    let processed = 0
    let sent = 0

    for (const user of users) {
      const userDrop = await getOrCreateTodayUserDrop(user)

      if (!userDrop || !userDrop.drop) {
        continue
      }

      processed += 1

      // skip if already delivered
      if (userDrop.deliveredAt) {
        continue
      }

      // send email
      await sendDropEmail({
        user,
        drop: userDrop.drop,
        userDrop,
      })

      // mark as delivered
      await prisma.userDrop.update({
        where: { id: userDrop.id },
        data: {
          deliveredAt: new Date(),
          channel: 'email',
        },
      })

      sent += 1
    }

    return NextResponse.json({
      ok: true,
      usersChecked: users.length,
      dropsProcessed: processed,
      emailsSent: sent,
    })
  } catch (err) {
    console.error('run-daily-drops error:', err)
    return NextResponse.json(
      { ok: false, message: 'Internal error' },
      { status: 500 },
    )
  }
}
