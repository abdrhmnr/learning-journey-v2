import { Router }   from 'express'
import bcrypt        from 'bcryptjs'
import jwt           from 'jsonwebtoken'
import { z }         from 'zod'
import prisma        from '../lib/prisma.js'
import { authenticate } from '../middleware/auth.js'

const router = Router()

// ── Validation schemas ────────────────────────────────────
const RegisterSchema = z.object({
  name:     z.string().min(2).max(50),
  email:    z.string().email(),
  password: z.string().min(6)
})

const LoginSchema = z.object({
  email:    z.string().email(),
  password: z.string().min(1)
})

// ── Helper: generate token ────────────────────────────────
function signToken(user) {
  return jwt.sign(
    { userId: user.id, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: '30d' }
  )
}

// ── Helper: safe user object (no password) ────────────────
function safeUser(user) {
  const { password, ...rest } = user
  return rest
}

// POST /api/auth/register ─────────────────────────────────
router.post('/register', async (req, res) => {
  const parsed = RegisterSchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.errors[0].message })
  }

  const { name, email, password } = parsed.data

  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) {
    return res.status(409).json({ error: 'Email already registered' })
  }

  const hashed = await bcrypt.hash(password, 12)
  const user   = await prisma.user.create({
    data: { name, email, password: hashed }
  })

  // Award welcome XP
  await prisma.xpLog.create({
    data: { userId: user.id, amount: 50, reason: 'مرحباً بك في رحلة التعلم! 🎉' }
  })
  await prisma.user.update({
    where: { id: user.id },
    data:  { xp: 50 }
  })

  const token = signToken(user)
  res.status(201).json({ token, user: safeUser(user) })
})

// POST /api/auth/login ────────────────────────────────────
router.post('/login', async (req, res) => {
  const parsed = LoginSchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.errors[0].message })
  }

  const { email, password } = parsed.data

  const user = await prisma.user.findUnique({ where: { email } })
  if (!user) {
    return res.status(401).json({ error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة' })
  }

  const valid = await bcrypt.compare(password, user.password)
  if (!valid) {
    return res.status(401).json({ error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة' })
  }

  // Update streak
  const today    = new Date().toISOString().split('T')[0]
  const lastDate = user.lastActiveDate
  let   streak   = user.streak

  if (lastDate) {
    const diff = Math.floor(
      (new Date(today) - new Date(lastDate)) / (1000 * 60 * 60 * 24)
    )
    if (diff === 1)      streak += 1
    else if (diff > 1)   streak  = 1
  } else {
    streak = 1
  }

  const updated = await prisma.user.update({
    where: { id: user.id },
    data:  { lastActiveDate: today, streak }
  })

  const token = signToken(user)
  res.json({ token, user: safeUser(updated) })
})

// GET /api/auth/me ────────────────────────────────────────
router.get('/me', authenticate, async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.userId } })
  if (!user) return res.status(404).json({ error: 'User not found' })
  res.json({ user: safeUser(user) })
})

// PATCH /api/auth/profile ─────────────────────────────────
router.patch('/profile', authenticate, async (req, res) => {
  const { name, avatar } = req.body
  const updated = await prisma.user.update({
    where: { id: req.userId },
    data:  { ...(name && { name }), ...(avatar && { avatar }) }
  })
  res.json({ user: safeUser(updated) })
})

// PATCH /api/auth/password ────────────────────────────────
router.patch('/password', authenticate, async (req, res) => {
  const { currentPassword, newPassword } = req.body
  if (!currentPassword || !newPassword || newPassword.length < 6) {
    return res.status(400).json({ error: 'Invalid password data' })
  }

  const user  = await prisma.user.findUnique({ where: { id: req.userId } })
  const valid = await bcrypt.compare(currentPassword, user.password)
  if (!valid) return res.status(401).json({ error: 'Current password is incorrect' })

  const hashed = await bcrypt.hash(newPassword, 12)
  await prisma.user.update({ where: { id: req.userId }, data: { password: hashed } })
  res.json({ message: 'Password updated successfully' })
})

export default router
