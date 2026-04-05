import { Router } from 'express'
import prisma     from '../lib/prisma.js'
import { authenticate } from '../middleware/auth.js'

const router = Router()
router.use(authenticate)

// GET all flashcards
router.get('/', async (req, res) => {
  const { deck } = req.query
  const cards = await prisma.flashcard.findMany({
    where:   { userId: req.userId, ...(deck && { deck }) },
    orderBy: { nextReview: 'asc' }
  })
  res.json({ cards })
})

// GET decks list
router.get('/decks', async (req, res) => {
  const cards = await prisma.flashcard.findMany({
    where:  { userId: req.userId },
    select: { deck: true }
  })
  const decks = [...new Set(cards.map(c => c.deck))]
  res.json({ decks })
})

// GET cards due for review
router.get('/due', async (req, res) => {
  const cards = await prisma.flashcard.findMany({
    where:   { userId: req.userId, nextReview: { lte: new Date() } },
    orderBy: { nextReview: 'asc' },
    take:    20
  })
  res.json({ cards })
})

// POST create card
router.post('/', async (req, res) => {
  const { front, back, deck } = req.body
  if (!front || !back) return res.status(400).json({ error: 'front and back required' })
  const card = await prisma.flashcard.create({
    data: { userId: req.userId, front, back, deck: deck || 'General' }
  })
  res.status(201).json({ card })
})

// PATCH review card (spaced repetition)
router.patch('/:id/review', async (req, res) => {
  const { quality } = req.body // 0=again 1=hard 2=good 3=easy
  const card = await prisma.flashcard.findFirst({
    where: { id: req.params.id, userId: req.userId }
  })
  if (!card) return res.status(404).json({ error: 'Card not found' })

  // Simple SM-2 intervals (days)
  const intervals = { 0: 1, 1: 3, 2: 7, 3: 14 }
  const days      = intervals[quality] ?? 7
  const nextReview = new Date()
  nextReview.setDate(nextReview.getDate() + days)

  const updated = await prisma.flashcard.update({
    where: { id: req.params.id },
    data:  {
      difficulty:  quality,
      nextReview,
      reviewCount: { increment: 1 }
    }
  })

  // XP for reviewing
  await prisma.user.update({
    where: { id: req.userId },
    data:  { xp: { increment: 5 } }
  })

  res.json({ card: updated })
})

// PUT update card
router.put('/:id', async (req, res) => {
  const card = await prisma.flashcard.findFirst({ where: { id: req.params.id, userId: req.userId } })
  if (!card) return res.status(404).json({ error: 'Not found' })
  const updated = await prisma.flashcard.update({ where: { id: req.params.id }, data: req.body })
  res.json({ card: updated })
})

// DELETE card
router.delete('/:id', async (req, res) => {
  const card = await prisma.flashcard.findFirst({ where: { id: req.params.id, userId: req.userId } })
  if (!card) return res.status(404).json({ error: 'Not found' })
  await prisma.flashcard.delete({ where: { id: req.params.id } })
  res.json({ message: 'Deleted' })
})

export default router
