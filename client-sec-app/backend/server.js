const crypto = require('node:crypto')
const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const rateLimit = require('express-rate-limit')
const session = require('express-session')
const cookieParser = require('cookie-parser')
const csrf = require('csurf')

const app = express()
const PORT = process.env.PORT || 4000

app.use(
  cors({
    origin: process.env.FRONTEND_ORIGIN || 'http://localhost:5173',
    credentials: true,
  }),
)
app.use(express.json({ limit: '200kb' }))
app.use(cookieParser())

app.use((req, res, next) => {
  res.locals.nonce = crypto.randomBytes(16).toString('base64')
  next()
})

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", (req, res) => `'nonce-${res.locals.nonce}'`],
        styleSrc: ["'self'", (req, res) => `'nonce-${res.locals.nonce}'`],
        imgSrc: ["'self'", 'data:', 'https:'],
        connectSrc: ["'self'", process.env.FRONTEND_ORIGIN || 'http://localhost:5173'],
        frameAncestors: ["'none'"],
        baseUri: ["'self'"],
        formAction: ["'self'"],
        objectSrc: ["'none'"],
        upgradeInsecureRequests: [],
      },
    },
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  }),
)

app.use(
  session({
    secret: process.env.SESSION_SECRET || 'dev-only-change-this-secret',
    name: 'sessionId',
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 1000 * 60 * 60,
    },
    resave: false,
    saveUninitialized: false,
  }),
)

app.use(
  rateLimit({
    windowMs: 60 * 1000,
    max: 120,
    standardHeaders: true,
    legacyHeaders: false,
  }),
)

const csrfProtection = csrf({ cookie: true })

function sanitizeText(input) {
  if (typeof input !== 'string') {
    return ''
  }

  return input.trim().replace(/[<>]/g, '')
}

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'client-sec-backend' })
})

app.get('/api/csrf-token', csrfProtection, (req, res) => {
  res.json({ csrfToken: req.csrfToken() })
})

app.post('/api/checkout', csrfProtection, (req, res) => {
  const notes = sanitizeText(req.body?.notes)

  if (!notes) {
    return res.status(400).json({ message: 'Sanitized notes cannot be empty.' })
  }

  return res.status(200).json({
    message: 'Checkout accepted securely.',
    notes,
  })
})

app.post('/api/security/log', (req, res) => {
  const { event, details, timestamp } = req.body || {}

  if (!event || !timestamp) {
    return res.status(400).json({ received: false, reason: 'Missing event fields.' })
  }

  // In production, route this into central log storage instead of stdout.
  console.warn('[SECURITY EVENT]', { event, details, timestamp })
  return res.status(200).json({ received: true })
})

app.use((err, req, res, next) => {
  if (err?.code === 'EBADCSRFTOKEN') {
    return res.status(403).json({ message: 'Invalid CSRF token.' })
  }

  return next(err)
})

app.listen(PORT, () => {
  console.log(`Secure backend listening on http://localhost:${PORT}`)
})
