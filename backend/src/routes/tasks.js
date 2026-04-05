import { Router } from 'express'
import prisma     from '../lib/prisma.js'
import { authenticate } from '../middleware/auth.js'

const router = Router()
router.use(authenticate)

// Helper: ensure task belongs to user
async function ownsTask(taskId, userId) {
  const task = await prisma.task.findFirst({
    where:   { id: taskId },
    include: { group: { include: { plan: true } } }
  })
  return task && task.group.plan.userId === userId ? task : null
}

// POST /api/tasks ─────────────────────────────────────────
router.post('/', async (req, res) => {
  const { groupId, title, description, priority, tags, links, dueDate, notes } = req.body

  const group = await prisma.group.findFirst({
    where:   { id: groupId },
    include: { plan: true }
  })
  if (!group || group.plan.userId !== req.userId) {
    return res.status(404).json({ error: 'Group not found' })
  }

  const count = await prisma.task.count({ where: { groupId } })
  const task  = await prisma.task.create({
    data: {
      groupId,
      title,
      description: description || null,
      priority:    priority    || 'medium',
      tags:        JSON.stringify(tags  || []),
      links:       JSON.stringify(links || []),
      notes:       notes   || null,
      dueDate:     dueDate ? new Date(dueDate) : null,
      order:       count
    }
  })

  res.status(201).json({
    task: { ...task, tags: JSON.parse(task.tags), links: JSON.parse(task.links) }
  })
})

// PUT /api/tasks/:id ──────────────────────────────────────
router.put('/:id', async (req, res) => {
  const existing = await ownsTask(req.params.id, req.userId)
  if (!existing) return res.status(404).json({ error: 'Task not found' })

  const { title, description, priority, tags, links, dueDate, notes, status, order } = req.body

  const updated = await prisma.task.update({
    where: { id: req.params.id },
    data:  {
      ...(title       !== undefined && { title }),
      ...(description !== undefined && { description }),
      ...(priority    !== undefined && { priority }),
      ...(tags        !== undefined && { tags: JSON.stringify(tags) }),
      ...(links       !== undefined && { links: JSON.stringify(links) }),
      ...(notes       !== undefined && { notes }),
      ...(dueDate     !== undefined && { dueDate: dueDate ? new Date(dueDate) : null }),
      ...(status      !== undefined && { status }),
      ...(order       !== undefined && { order })
    }
  })

  res.json({
    task: { ...updated, tags: JSON.parse(updated.tags), links: JSON.parse(updated.links) }
  })
})

// PATCH /api/tasks/:id/complete ───────────────────────────
router.patch('/:id/complete', async (req, res) => {
  const existing = await ownsTask(req.params.id, req.userId)
  if (!existing) return res.status(404).json({ error: 'Task not found' })

  const isDone = existing.status !== 'done'
  const task   = await prisma.task.update({
    where: { id: req.params.id },
    data:  {
      status:      isDone ? 'done' : 'pending',
      completedAt: isDone ? new Date() : null
    }
  })

  // Award XP for completing
  if (isDone) {
    const xpAmount = { low: 10, medium: 20, high: 30 }[existing.priority] || 20
    await prisma.xpLog.create({
      data: { userId: req.userId, amount: xpAmount, reason: `أنجزت: ${existing.title} ✅` }
    })
    await prisma.user.update({
      where: { id: req.userId },
      data:  { xp: { increment: xpAmount } }
    })
    // Check and update level
    const user = await prisma.user.findUnique({ where: { id: req.userId } })
    const newLevel = Math.floor(user.xp / 500) + 1
    if (newLevel > user.level) {
      await prisma.user.update({ where: { id: req.userId }, data: { level: newLevel } })
    }
  }

  res.json({
    task: { ...task, tags: JSON.parse(task.tags), links: JSON.parse(task.links) }
  })
})

// DELETE /api/tasks/:id ───────────────────────────────────
router.delete('/:id', async (req, res) => {
  const existing = await ownsTask(req.params.id, req.userId)
  if (!existing) return res.status(404).json({ error: 'Task not found' })

  await prisma.task.delete({ where: { id: req.params.id } })
  res.json({ message: 'Task deleted' })
})

// PATCH /api/tasks/reorder ────────────────────────────────
router.patch('/reorder', async (req, res) => {
  const { tasks } = req.body // [{id, order}]
  if (!Array.isArray(tasks)) return res.status(400).json({ error: 'tasks array required' })

  await Promise.all(
    tasks.map(({ id, order }) =>
      prisma.task.updateMany({ where: { id }, data: { order } })
    )
  )
  res.json({ message: 'Reordered' })
})

export default router
