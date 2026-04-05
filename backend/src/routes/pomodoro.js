import { Router } from 'express'
import prisma     from '../lib/prisma.js'
import { authenticate } from '../middleware/auth.js'

const router = Router()
router.use(authenticate)

// GET /api/pomodoro?date=YYYY-MM-DD
router.get('/', async (req, res) => {
  const { date, limit = '50' } = req.query
  const where = { userId: req.userId, ...(date && { date }) }
  const sessions = await prisma.pomodoroSession.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    take: parseInt(limit)
  })
  res.json({ sessions })
})

// GET /api/pomodoro/heatmap
router.get('/heatmap', async (req, res) => {
  const sessions = await prisma.pomodoroSession.findMany({
    where:   { userId: req.userId, type: 'work' },
    select:  { date: true, duration: true }
  })
  // Group by date
  const map = {}
  sessions.forEach(s => {
    map[s.date] = (map[s.date] || 0) + 1
  })
  res.json({ heatmap: map })
})

// POST /api/pomodoro
router.post('/', async (req, res) => {
  const { taskTitle, duration, type, date } = req.body
  const session = await prisma.pomodoroSession.create({
    data: {
      userId:    req.userId,
      taskTitle: taskTitle || null,
      duration:  duration  || 25,
      type:      type      || 'work',
      date:      date      || new Date().toISOString().split('T')[0]
    }
  })

  // Award XP for work sessions
  if (!type || type === 'work') {
    const xp = 15
    await prisma.xpLog.create({
      data: { userId: req.userId, amount: xp, reason: 'جلسة بومودورو مكتملة 🍅' }
    })
    await prisma.user.update({
      where: { id: req.userId },
      data:  { xp: { increment: xp } }
    })
  }

  res.status(201).json({ session })
})

// GET /api/pomodoro/stats
router.get('/stats', async (req, res) => {
  const today = new Date().toISOString().split('T')[0]
  const [todaySessions, totalSessions, totalMinutes] = await Promise.all([
    prisma.pomodoroSession.count({ where: { userId: req.userId, date: today, type: 'work' } }),
    prisma.pomodoroSession.count({ where: { userId: req.userId, type: 'work' } }),
    prisma.pomodoroSession.aggregate({
      where:   { userId: req.userId, type: 'work' },
      _sum:    { duration: true }
    })
  ])
  res.json({ todaySessions, totalSessions, totalMinutes: totalMinutes._sum.duration || 0 })
})

export default router
