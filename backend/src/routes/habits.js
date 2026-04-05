import { Router } from 'express'
import prisma     from '../lib/prisma.js'
import { authenticate } from '../middleware/auth.js'

const router = Router()
router.use(authenticate)

router.get('/', async (req, res) => {
  const today  = new Date().toISOString().split('T')[0]
  const habits = await prisma.habit.findMany({
    where:   { userId: req.userId },
    include: { logs: { where: { date: today } } }
  })
  res.json({ habits: habits.map(h => ({ ...h, doneToday: h.logs.length > 0 })) })
})

router.post('/', async (req, res) => {
  const { name, icon, color, frequency } = req.body
  const habit = await prisma.habit.create({
    data: { name, icon: icon || '⭐', color: color || '#6366f1', frequency: frequency || 'daily', userId: req.userId }
  })
  res.status(201).json({ habit })
})

router.patch('/:id/toggle', async (req, res) => {
  const habit = await prisma.habit.findFirst({ where: { id: req.params.id, userId: req.userId } })
  if (!habit) return res.status(404).json({ error: 'Not found' })

  const today   = req.body.date || new Date().toISOString().split('T')[0]
  const existing = await prisma.habitLog.findUnique({
    where: { habitId_date: { habitId: req.params.id, date: today } }
  })

  if (existing) {
    await prisma.habitLog.delete({ where: { id: existing.id } })
    res.json({ done: false })
  } else {
    await prisma.habitLog.create({
      data: { habitId: req.params.id, userId: req.userId, date: today }
    })
    await prisma.user.update({ where: { id: req.userId }, data: { xp: { increment: 10 } } })
    res.json({ done: true })
  }
})

router.get('/:id/logs', async (req, res) => {
  const logs = await prisma.habitLog.findMany({
    where:   { habitId: req.params.id, userId: req.userId },
    orderBy: { date: 'desc' },
    take:    90
  })
  res.json({ logs })
})

router.delete('/:id', async (req, res) => {
  const habit = await prisma.habit.findFirst({ where: { id: req.params.id, userId: req.userId } })
  if (!habit) return res.status(404).json({ error: 'Not found' })
  await prisma.habit.delete({ where: { id: req.params.id } })
  res.json({ message: 'Deleted' })
})

export default router
