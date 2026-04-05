import { Router } from 'express'
import prisma     from '../lib/prisma.js'
import { authenticate } from '../middleware/auth.js'

const router = Router()
router.use(authenticate)

// ─── YouTube ─────────────────────────────────────────────
router.get('/', async (req, res) => {
  const links = await prisma.youtubeLink.findMany({
    where:   { userId: req.userId },
    orderBy: { createdAt: 'desc' }
  })
  res.json({ links })
})

router.post('/', async (req, res) => {
  const { url, title, thumbnail, channelName, playlist, notes } = req.body
  if (!url || !title) return res.status(400).json({ error: 'url and title required' })
  const link = await prisma.youtubeLink.create({
    data: { userId: req.userId, url, title, thumbnail, channelName, playlist, notes }
  })
  res.status(201).json({ link })
})

router.patch('/:id', async (req, res) => {
  const link = await prisma.youtubeLink.findFirst({ where: { id: req.params.id, userId: req.userId } })
  if (!link) return res.status(404).json({ error: 'Not found' })
  const updated = await prisma.youtubeLink.update({
    where: { id: req.params.id },
    data:  {
      ...req.body,
      ...(req.body.isWatched && !link.isWatched ? { watchedAt: new Date() } : {})
    }
  })
  res.json({ link: updated })
})

router.delete('/:id', async (req, res) => {
  const link = await prisma.youtubeLink.findFirst({ where: { id: req.params.id, userId: req.userId } })
  if (!link) return res.status(404).json({ error: 'Not found' })
  await prisma.youtubeLink.delete({ where: { id: req.params.id } })
  res.json({ message: 'Deleted' })
})

export default router
