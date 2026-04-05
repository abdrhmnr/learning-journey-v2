import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'

import authRoutes      from './routes/auth.js'
import plansRoutes     from './routes/plans.js'
import tasksRoutes     from './routes/tasks.js'
import projectsRoutes  from './routes/projects.js'
import pomodoroRoutes  from './routes/pomodoro.js'
import journalRoutes   from './routes/journal.js'
import flashcardRoutes from './routes/flashcards.js'
import habitsRoutes    from './routes/habits.js'
import youtubeRoutes   from './routes/youtube.js'
import kanbanRoutes    from './routes/kanban.js'
import statsRoutes     from './routes/stats.js'
import xpRoutes        from './routes/xp.js'

dotenv.config()

const app  = express()
const PORT = process.env.PORT || 3001

// ─── Middleware ───────────────────────────────────────────
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true
}))
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true }))

// ─── Request Logger (dev only) ────────────────────────────
app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`)
  next()
})

// ─── Routes ───────────────────────────────────────────────
app.use('/api/auth',       authRoutes)
app.use('/api/plans',      plansRoutes)
app.use('/api/tasks',      tasksRoutes)
app.use('/api/projects',   projectsRoutes)
app.use('/api/pomodoro',   pomodoroRoutes)
app.use('/api/journal',    journalRoutes)
app.use('/api/flashcards', flashcardRoutes)
app.use('/api/habits',     habitsRoutes)
app.use('/api/youtube',    youtubeRoutes)
app.use('/api/kanban',     kanbanRoutes)
app.use('/api/stats',      statsRoutes)
app.use('/api/xp',         xpRoutes)

// ─── Health Check ─────────────────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// ─── 404 Handler ─────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ error: 'Route not found' })
})

// ─── Global Error Handler ─────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error('[ERROR]', err)
  const status  = err.status || 500
  const message = err.message || 'Internal server error'
  res.status(status).json({ error: message })
})

// ─── Start ────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🚀 Server running at http://localhost:${PORT}`)
  console.log(`📊 DB Studio:  npx prisma studio`)
  console.log(`🌐 Frontend:   http://localhost:5173\n`)
})
