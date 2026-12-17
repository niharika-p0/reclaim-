import 'dotenv/config'
import crypto from 'node:crypto'
import express from 'express'
import nodemailer from 'nodemailer'

const app = express()
const port = Number(process.env.API_PORT || 3001)
const codeLifetimeMs = 5 * 60 * 1000
const resendCooldownMs = 60 * 1000
const hourlySendLimit = 5
const maxVerifyAttempts = 5
const challenges = new Map()
const sendHistory = new Map()
const ipSendHistory = new Map()
const otpSecret = process.env.OTP_HASH_SECRET || crypto.randomBytes(32)

app.disable('x-powered-by')
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('Cache-Control', 'no-store')
  next()
})
app.use(express.json({ limit: '10kb' }))

function normalizeEmail(value) {
  if (typeof value !== 'string') return null
  const email = value.trim().toLowerCase()
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null
  return email
}

function hashCode(email, code) {
  return crypto.createHmac('sha256', otpSecret).update(`${email}:${code}`).digest()
}

function getMailer() {
  const user = process.env.GMAIL_USER?.trim()
  const password = process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, '')
  const sender = process.env.GMAIL_FROM_EMAIL?.trim().toLowerCase()
  if (!user || !password || !sender || sender !== user.toLowerCase()) return null

  return {
    sender,
    transporter: nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: { user, pass: password },
      connectionTimeout: 15000,
      greetingTimeout: 10000,
      socketTimeout: 20000,
    }),
  }
}

app.get('/api/health', (_req, res) => {
  const mailerReady = Boolean(
    process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD && process.env.GMAIL_FROM_EMAIL
  )
  res.json({ ok: true, emailOtpConfigured: mailerReady })
})

app.post('/api/email-otp/send', async (req, res) => {
  const email = normalizeEmail(req.body?.email)
  if (!email) return res.status(400).json({ code: 'INVALID_EMAIL' })

  const ip = req.ip || 'unknown'
  const now = Date.now()
  const ipHistory = (ipSendHistory.get(ip) || []).filter((sentAt) => now - sentAt < 60 * 60 * 1000)
  if (ipHistory.length >= 10) {
    return res.status(429).json({ code: 'EMAIL_SEND_LIMIT', retryAfterSeconds: 60 * 60 })
  }
  ipHistory.push(now)
  ipSendHistory.set(ip, ipHistory)

  const mailer = getMailer()
  if (!mailer) return res.status(503).json({ code: 'EMAIL_SENDER_NOT_CONFIGURED' })

  const history = (sendHistory.get(email) || []).filter((sentAt) => now - sentAt < 60 * 60 * 1000)
  if (history.length > 0 && now - history[history.length - 1] < resendCooldownMs) {
    return res.status(429).json({
      code: 'EMAIL_RESEND_WAIT',
      retryAfterSeconds: Math.ceil((resendCooldownMs - (now - history[history.length - 1])) / 1000),
    })
  }
  if (history.length >= hourlySendLimit) {
    return res.status(429).json({ code: 'EMAIL_SEND_LIMIT', retryAfterSeconds: 60 * 60 })
  }

  const code = crypto.randomInt(0, 1_000_000).toString().padStart(6, '0')
  try {
    await mailer.transporter.sendMail({
      from: `ReClaim Demo <${mailer.sender}>`,
      to: email,
      subject: 'Your ReClaim demo verification code',
      text: [
        `Your ReClaim demo verification code is: ${code}`,
        '',
        'Enter this code in the ReClaim prototype to continue to the simulated DigiLocker document fetch.',
        'This is a ReClaim email verification code. It is not a DigiLocker OTP and does not sign in to DigiLocker.',
        'The code expires in 5 minutes. If you did not request it, you can ignore this email.',
      ].join('\n'),
      html: `<p>Your ReClaim demo verification code is:</p><p style="font-size:28px;font-weight:bold;letter-spacing:6px">${code}</p><p>Enter this code in the ReClaim prototype to continue to the simulated DigiLocker document fetch.</p><p>This is a ReClaim email verification code. It is not a DigiLocker OTP and does not sign in to DigiLocker.</p><p>The code expires in 5 minutes. If you did not request it, you can ignore this email.</p>`,
    })
  } catch (error) {
    console.error('Email OTP delivery failed:', error?.code || 'SMTP_ERROR')
    return res.status(502).json({ code: 'EMAIL_DELIVERY_FAILED' })
  }

  challenges.set(email, {
    digest: hashCode(email, code),
    createdAt: now,
    expiresAt: now + codeLifetimeMs,
    attempts: 0,
  })
  history.push(now)
  sendHistory.set(email, history)
  return res.json({ ok: true, expiresInSeconds: codeLifetimeMs / 1000, retryAfterSeconds: resendCooldownMs / 1000 })
})

app.post('/api/email-otp/verify', (req, res) => {
  const email = normalizeEmail(req.body?.email)
  const code = typeof req.body?.code === 'string' ? req.body.code.trim() : ''
  if (!email || !/^\d{6}$/.test(code)) return res.status(400).json({ code: 'INVALID_CODE' })

  const challenge = challenges.get(email)
  if (!challenge || Date.now() > challenge.expiresAt || challenge.attempts >= maxVerifyAttempts) {
    challenges.delete(email)
    return res.status(400).json({ code: 'CODE_EXPIRED_OR_INVALID' })
  }

  challenge.attempts += 1
  const candidate = hashCode(email, code)
  if (!crypto.timingSafeEqual(candidate, challenge.digest)) {
    if (challenge.attempts >= maxVerifyAttempts) challenges.delete(email)
    return res.status(400).json({ code: 'CODE_EXPIRED_OR_INVALID' })
  }

  challenges.delete(email)
  return res.json({ ok: true, verified: true })
})

app.listen(port, () => {
  console.log(`ReClaim email OTP API listening on http://localhost:${port}`)
  if (!getMailer()) console.log('Gmail sender is not configured yet; email OTP requests will return EMAIL_SENDER_NOT_CONFIGURED.')
})
