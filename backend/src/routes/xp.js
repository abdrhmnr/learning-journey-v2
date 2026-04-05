import { Router } from 'express'
import prisma     from '../lib/prisma.js'
import { authenticate } from '../middleware/auth.js'

const router = Router()
router.use(authenticate)

// GET /api/xp  — XP log history
router.get('/', async (req, res) => {
  const logs = await prisma.xpLog.findMany({
    where:   { userId: req.userId },
    orderBy: { createdAt: 'desc' },
    take:    50
  })
  res.json({ logs })
})

// GET /api/xp/leaderboard  — (future: global. for now user's own milestones)
router.get('/milestones', async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.userId } })
  const milestones = [
    { xp: 100,  label: 'مبتدئ',        icon: '🌱' },
    { xp: 500,  label: 'متعلم',         icon: '📚' },
    { xp: 1000, label: 'متقدم',         icon: '🚀' },
    { xp: 2500, label: 'خبير',          icon: '⭐' },
    { xp: 5000, label: 'أستاذ',         icon: '🎓' },
    { xp: 10000, label: 'أسطورة',       icon: '🏆' }
  ].map(m => ({ ...m, achieved: user.xp >= m.xp }))
  res.json({ xp: user.xp, level: user.level, milestones })
})

export default router
