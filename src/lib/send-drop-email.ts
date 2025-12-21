// src/lib/send-drop-email.ts
import { format } from 'date-fns'
import type { User, Drop, UserDrop } from '@/generated/prisma/client'
import { sendMail } from './email'

export async function sendDropEmail(params: {
  user: User
  drop: Drop
  userDrop: UserDrop
}) {
  const { user, drop, userDrop } = params

  if (!user.email) return

  const dateStr = format(userDrop.scheduledFor, 'PPP')
  const subject = `Today’s Tech Drop: ${drop.title}`

  const text = [
    `Hi ${user.name || ''}`.trim() + ',',
    '',
    `Here’s your Tech Drop for ${dateStr}:`,
    '',
    drop.title,
    '',
    'Why this matters:',
    drop.whyItMatters,
    '',
    'Analogy:',
    drop.analogy,
    '',
    'Example:',
    drop.example,
    '',
    'One key takeaway:',
    drop.takeaway,
    '',
    'Open your dashboard to read this in a better layout:',
    'https://your-deployed-domain.com/dashboard', // TODO: replace with real domain
    '',
    '— Tech Drops',
  ].join('\n')

  const html = `
  <div style="font-family: system-ui,-apple-system,Segoe UI,sans-serif; background:#020617; color:#e5e7eb; padding:24px;">
    <div style="max-width:640px;margin:0 auto;">
      <p style="font-size:14px;color:#9ca3af;margin:0 0 12px 0;">
        Hi ${user.name || ''}${user.name ? ',' : ''}
      </p>
      <p style="font-size:14px;color:#9ca3af;margin:0 0 16px 0;">
        Here’s your Tech Drop for <span style="color:#fbbf24;">${dateStr}</span>.
      </p>

      <div style="border-radius:16px;border:1px solid #27272a;background:#020617;padding:20px;">
        <div style="margin-bottom:8px;">
          ${
            drop.topic
              ? `<span style="display:inline-block;border-radius:999px;border:1px solid rgba(251,191,36,0.5);background:rgba(251,191,36,0.1);color:#facc15;font-size:11px;padding:4px 10px;margin-right:6px;">${drop.topic}</span>`
              : ''
          }
          ${
            drop.level
              ? `<span style="display:inline-block;border-radius:999px;border:1px solid #3f3f46;background:#09090b;font-size:11px;padding:4px 10px;margin-right:6px;">Level: ${drop.level}</span>`
              : ''
          }
          ${
            drop.forContext
              ? `<span style="display:inline-block;border-radius:999px;border:1px solid #3f3f46;background:#09090b;font-size:11px;padding:4px 10px;">For: ${drop.forContext}</span>`
              : ''
          }
        </div>

        <h1 style="font-size:20px;line-height:1.3;color:#f9fafb;margin:8px 0 12px 0;">
          ${drop.title}
        </h1>

        <p style="font-size:14px;color:#e5e7eb;margin:0 0 16px 0;">
          ${drop.summary}
        </p>

        <h2 style="font-size:11px;text-transform:uppercase;letter-spacing:0.16em;color:#fbbf24;margin:16px 0 4px 0;">
          Why this matters
        </h2>
        <p style="font-size:13px;color:#d4d4d8;margin:0 0 12px 0;">
          ${drop.whyItMatters}
        </p>

        <h2 style="font-size:11px;text-transform:uppercase;letter-spacing:0.16em;color:#fbbf24;margin:16px 0 4px 0;">
          Analogy
        </h2>
        <p style="font-size:13px;color:#d4d4d8;margin:0 0 12px 0;">
          ${drop.analogy}
        </p>

        <h2 style="font-size:11px;text-transform:uppercase;letter-spacing:0.16em;color:#fbbf24;margin:16px 0 4px 0;">
          Example
        </h2>
        <p style="font-size:13px;color:#d4d4d8;margin:0 0 12px 0;">
          ${drop.example}
        </p>

        <h2 style="font-size:11px;text-transform:uppercase;letter-spacing:0.16em;color:#fbbf24;margin:16px 0 4px 0;">
          One key takeaway
        </h2>
        <p style="font-size:13px;color:#fefce8;margin:0 0 16px 0;">
          ${drop.takeaway}
        </p>

        <div style="margin-top:20px;">
          <a href="https://your-deployed-domain.com/dashboard"
             style="display:inline-block;background:#fbbf24;color:#000;padding:10px 18px;border-radius:999px;font-size:13px;font-weight:600;text-decoration:none;">
            Open in dashboard
          </a>
        </div>
      </div>

      <p style="font-size:11px;color:#6b7280;margin-top:16px;">
        You’re receiving this because you created an account on Tech Drops.
      </p>
    </div>
  </div>
  `

  await sendMail({
    to: user.email,
    subject,
    html,
    text,
  })
}
