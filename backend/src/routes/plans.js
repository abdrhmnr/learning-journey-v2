import { Router } from 'express'
import { z }      from 'zod'
import prisma     from '../lib/prisma.js'
import { authenticate } from '../middleware/auth.js'

const router = Router()
router.use(authenticate)

const PlanSchema = z.object({
  name:        z.string().min(1).max(100),
  icon:        z.string().optional(),
  description: z.string().optional(),
  color:       z.string().optional()
})

// GET /api/plans ──────────────────────────────────────────
router.get('/', async (req, res) => {
  const plans = await prisma.plan.findMany({
    where:   { userId: req.userId, isArchived: false },
    include: {
      groups: {
        orderBy: { order: 'asc' },
        include: {
          tasks: { orderBy: { order: 'asc' } }
        }
      }
    },
    orderBy: { createdAt: 'asc' }
  })

  // Parse JSON fields in tasks
  const parsed = plans.map(plan => ({
    ...plan,
    groups: plan.groups.map(group => ({
      ...group,
      tasks: group.tasks.map(task => ({
        ...task,
        tags:  JSON.parse(task.tags  || '[]'),
        links: JSON.parse(task.links || '[]')
      }))
    }))
  }))

  res.json({ plans: parsed })
})

// POST /api/plans ─────────────────────────────────────────
router.post('/', async (req, res) => {
  const parsed = PlanSchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.errors[0].message })
  }

  const plan = await prisma.plan.create({
    data: { ...parsed.data, userId: req.userId }
  })
  res.status(201).json({ plan })
})

// PUT /api/plans/:id ──────────────────────────────────────
router.put('/:id', async (req, res) => {
  const plan = await prisma.plan.findFirst({
    where: { id: req.params.id, userId: req.userId }
  })
  if (!plan) return res.status(404).json({ error: 'Plan not found' })

  const updated = await prisma.plan.update({
    where: { id: req.params.id },
    data:  req.body
  })
  res.json({ plan: updated })
})

// DELETE /api/plans/:id ───────────────────────────────────
router.delete('/:id', async (req, res) => {
  const plan = await prisma.plan.findFirst({
    where: { id: req.params.id, userId: req.userId }
  })
  if (!plan) return res.status(404).json({ error: 'Plan not found' })

  await prisma.plan.delete({ where: { id: req.params.id } })
  res.json({ message: 'Plan deleted' })
})

// POST /api/plans/:id/groups ──────────────────────────────
router.post('/:id/groups', async (req, res) => {
  const plan = await prisma.plan.findFirst({
    where: { id: req.params.id, userId: req.userId }
  })
  if (!plan) return res.status(404).json({ error: 'Plan not found' })

  const { name } = req.body
  if (!name) return res.status(400).json({ error: 'Group name required' })

  const count = await prisma.group.count({ where: { planId: req.params.id } })
  const group = await prisma.group.create({
    data: { name, planId: req.params.id, order: count }
  })
  res.status(201).json({ group })
})

// PUT /api/plans/groups/:groupId ──────────────────────────
router.put('/groups/:groupId', async (req, res) => {
  const group = await prisma.group.findFirst({
    where:   { id: req.params.groupId },
    include: { plan: true }
  })
  if (!group || group.plan.userId !== req.userId) {
    return res.status(404).json({ error: 'Group not found' })
  }

  const updated = await prisma.group.update({
    where: { id: req.params.groupId },
    data:  { name: req.body.name, order: req.body.order }
  })
  res.json({ group: updated })
})

// DELETE /api/plans/groups/:groupId ───────────────────────
router.delete('/groups/:groupId', async (req, res) => {
  const group = await prisma.group.findFirst({
    where:   { id: req.params.groupId },
    include: { plan: true }
  })
  if (!group || group.plan.userId !== req.userId) {
    return res.status(404).json({ error: 'Group not found' })
  }

  await prisma.group.delete({ where: { id: req.params.groupId } })
  res.json({ message: 'Group deleted' })
})

export default router
