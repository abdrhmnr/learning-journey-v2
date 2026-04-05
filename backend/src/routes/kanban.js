import { Router } from 'express'
import prisma     from '../lib/prisma.js'
import { authenticate } from '../middleware/auth.js'

const router = Router()
router.use(authenticate)

router.get('/', async (req, res) => {
  const boards = await prisma.kanbanBoard.findMany({
    where:   { userId: req.userId },
    include: {
      columns: {
        orderBy: { order: 'asc' },
        include: { cards: { orderBy: { order: 'asc' } } }
      }
    }
  })
  res.json({ boards: boards.map(b => ({
    ...b,
    columns: b.columns.map(col => ({
      ...col,
      cards: col.cards.map(c => ({ ...c, tags: JSON.parse(c.tags) }))
    }))
  })) })
})

router.post('/', async (req, res) => {
  const { name } = req.body
  const board = await prisma.kanbanBoard.create({
    data: {
      name, userId: req.userId,
      columns: {
        create: [
          { name: 'للبدء', color: '#6366f1', order: 0 },
          { name: 'جاري', color: '#f59e0b', order: 1 },
          { name: 'منتهي', color: '#10b981', order: 2 }
        ]
      }
    },
    include: { columns: { include: { cards: true } } }
  })
  res.status(201).json({ board })
})

router.post('/:boardId/columns', async (req, res) => {
  const { name, color } = req.body
  const count = await prisma.kanbanColumn.count({ where: { boardId: req.params.boardId } })
  const column = await prisma.kanbanColumn.create({
    data: { name, color: color || '#6366f1', boardId: req.params.boardId, order: count },
    include: { cards: true }
  })
  res.status(201).json({ column })
})

router.post('/columns/:columnId/cards', async (req, res) => {
  const { title, description, priority, tags, dueDate } = req.body
  const count = await prisma.kanbanCard.count({ where: { columnId: req.params.columnId } })
  const card  = await prisma.kanbanCard.create({
    data: {
      title, description, priority: priority || 'medium',
      tags:    JSON.stringify(tags || []),
      dueDate: dueDate ? new Date(dueDate) : null,
      columnId: req.params.columnId, order: count
    }
  })
  res.status(201).json({ card: { ...card, tags: JSON.parse(card.tags) } })
})

router.patch('/cards/:cardId/move', async (req, res) => {
  const { columnId, order } = req.body
  const card = await prisma.kanbanCard.update({
    where: { id: req.params.cardId },
    data:  { columnId, order }
  })
  res.json({ card })
})

router.delete('/cards/:cardId', async (req, res) => {
  await prisma.kanbanCard.delete({ where: { id: req.params.cardId } })
  res.json({ message: 'Deleted' })
})

router.delete('/:boardId', async (req, res) => {
  const board = await prisma.kanbanBoard.findFirst({ where: { id: req.params.boardId, userId: req.userId } })
  if (!board) return res.status(404).json({ error: 'Not found' })
  await prisma.kanbanBoard.delete({ where: { id: req.params.boardId } })
  res.json({ message: 'Deleted' })
})

export default router
