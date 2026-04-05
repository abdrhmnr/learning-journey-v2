import { Router } from 'express'
import prisma     from '../lib/prisma.js'
import { authenticate } from '../middleware/auth.js'

const router = Router()
router.use(authenticate)

router.get('/', async (req, res) => {
  const projects = await prisma.project.findMany({
    where:   { userId: req.userId },
    include: { phases: { orderBy: { order: 'asc' } } },
    orderBy: { createdAt: 'desc' }
  })
  res.json({ projects })
})

router.post('/', async (req, res) => {
  const { name, description, icon } = req.body
  if (!name) return res.status(400).json({ error: 'name required' })
  const project = await prisma.project.create({
    data:    { name, description, icon: icon || '🛠️', userId: req.userId },
    include: { phases: true }
  })
  res.status(201).json({ project })
})

router.put('/:id', async (req, res) => {
  const proj = await prisma.project.findFirst({ where: { id: req.params.id, userId: req.userId } })
  if (!proj) return res.status(404).json({ error: 'Not found' })
  const updated = await prisma.project.update({
    where:   { id: req.params.id },
    data:    req.body,
    include: { phases: true }
  })
  res.json({ project: updated })
})

router.delete('/:id', async (req, res) => {
  const proj = await prisma.project.findFirst({ where: { id: req.params.id, userId: req.userId } })
  if (!proj) return res.status(404).json({ error: 'Not found' })
  await prisma.project.delete({ where: { id: req.params.id } })
  res.json({ message: 'Deleted' })
})

router.post('/:id/phases', async (req, res) => {
  const proj = await prisma.project.findFirst({ where: { id: req.params.id, userId: req.userId } })
  if (!proj) return res.status(404).json({ error: 'Not found' })
  const count = await prisma.projectPhase.count({ where: { projectId: req.params.id } })
  const phase = await prisma.projectPhase.create({
    data: { ...req.body, projectId: req.params.id, order: count }
  })
  res.status(201).json({ phase })
})

router.patch('/phases/:phaseId', async (req, res) => {
  const phase = await prisma.projectPhase.update({ where: { id: req.params.phaseId }, data: req.body })
  res.json({ phase })
})

router.delete('/phases/:phaseId', async (req, res) => {
  await prisma.projectPhase.delete({ where: { id: req.params.phaseId } })
  res.json({ message: 'Deleted' })
})

export default router
