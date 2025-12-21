// src/lib/email.ts
import nodemailer from 'nodemailer'

const host = process.env.SMTP_HOST
const port = process.env.SMTP_PORT
const user = process.env.SMTP_USER
const pass = process.env.SMTP_PASS
const from = process.env.EMAIL_FROM || process.env.SMTP_USER

let transporter: nodemailer.Transporter | null = null

function getTransporter() {
  if (!host || !port || !user || !pass || !from) {
    console.warn(
      '[email] Missing SMTP env vars – email sending is disabled. ' +
        'Set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, EMAIL_FROM.',
    )
    return null
  }

  if (!transporter) {
    transporter = nodemailer.createTransport({
      host,
      port: Number(port),
      secure: Number(port) === 465, // true for 465, false for 587
      auth: {
        user,
        pass,
      },
    })
  }

  return transporter
}

type SendMailOptions = {
  to: string
  subject: string
  html: string
  text?: string
}

export async function sendMail({ to, subject, html, text }: SendMailOptions) {
  const tx = getTransporter()
  if (!tx) {
    console.warn('[email] sendMail called but transporter is not configured')
    return
  }

  await tx.sendMail({
    from,
    to,
    subject,
    html,
    text,
  })
}
