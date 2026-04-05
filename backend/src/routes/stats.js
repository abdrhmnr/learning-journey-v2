// stats.js
import { Router } from 'express'
import prisma     from '../lib/prisma.js'
import { authenticate } from '../middleware/auth.js'

const router = Router()
router.use(authenticate)

// GET /api/stats  — dashboard overview
router.get('/', async (req, res) => {
  const uid   = req.userId
  const today = new Date().toISOString().split('T')[0]

  const [user, totalTasks, doneTasks, totalPlans, totalSessions, todaySessions, totalJournals] =
    await Promise.all([
      prisma.user.findUnique({ where: { id: uid } }),
      prisma.task.count({ where: { group: { plan: { userId: uid } } } }),
      prisma.task.count({ where: { group: { plan: { userId: uid } }, status: 'done' } }),
      prisma.plan.count({ where: { userId: uid } }),
      prisma.pomodoroSession.count({ where: { userId: uid, type: 'work' } }),
      prisma.pomodoroSession.count({ where: { userId: uid, type: 'work', date: today } }),
      prisma.journal.count({ where: { userId: uid } })
    ])

  const progress = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0

  res.json({
    user:         { xp: user.xp, level: user.level, streak: user.streak },
    totalTasks,   doneTasks,    progress,
    totalPlans,   totalSessions, todaySessions,
    totalJournals
  })
})

export default router
