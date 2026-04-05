// ─── journal.js ───────────────────────────────────────────
import { Router } from 'express'
import prisma     from '../lib/prisma.js'
import { authenticate } from '../middleware/auth.js'

const router = Router()
router.use(authenticate)

router.get('/', async (req, res) => {
  const entries = await prisma.journal.findMany({
    where:   { userId: req.userId },
    orderBy: { date: 'desc' },
    take:    30
  })
  res.json({ entries: entries.map(e => ({ ...e, tags: JSON.parse(e.tags) })) })
})

router.get('/:date', async (req, res) => {
  const entry = await prisma.journal.findUnique({
    where: { userId_date: { userId: req.userId, date: req.params.date } }
  })
  if (!entry) return res.json({ entry: null })
  res.json({ entry: { ...entry, tags: JSON.parse(entry.tags) } })
})

router.post('/', async (req, res) => {
  const { date, content, mood, tags } = req.body
  const entry = await prisma.journal.upsert({
    where:  { userId_date: { userId: req.userId, date } },
    update: { content, mood, tags: JSON.stringify(tags || []) },
    create: { userId: req.userId, date, content, mood, tags: JSON.stringify(tags || []) }
  })
  res.json({ entry: { ...entry, tags: JSON.parse(entry.tags) } })
})

router.delete('/:date', async (req, res) => {
  await prisma.journal.deleteMany({
    where: { userId: req.userId, date: req.params.date }
  })
  res.json({ message: 'Deleted' })
})

export default router
