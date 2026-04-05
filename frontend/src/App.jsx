import { useEffect }  from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'

import Layout        from '@/components/layout/Layout'
import LoginPage     from '@/pages/LoginPage'
import RegisterPage  from '@/pages/RegisterPage'
import DashboardPage from '@/pages/DashboardPage'
import PlansPage     from '@/pages/PlansPage'
import PlanDetailPage from '@/pages/PlanDetailPage'
import ProjectsPage  from '@/pages/ProjectsPage'
import PomodoroPage  from '@/pages/PomodoroPage'
import JournalPage   from '@/pages/JournalPage'
import FlashcardsPage from '@/pages/FlashcardsPage'
import HabitsPage    from '@/pages/HabitsPage'
import YouTubePage   from '@/pages/YouTubePage'
import KanbanPage    from '@/pages/KanbanPage'
import StatsPage     from '@/pages/StatsPage'
import ProfilePage    from '@/pages/ProfilePage'
import StudyPlanPage from '@/pages/StudyPlanPage'

// ── Dark mode persistence ─────────────────────────────────
if (localStorage.getItem('theme') === 'dark') {
  document.documentElement.classList.add('dark')
}

// ── Auth guard ────────────────────────────────────────────
function RequireAuth({ children }) {
  const token = useAuthStore(s => s.token)
  if (!token) return <Navigate to="/login" replace />
  return children
}

function GuestOnly({ children }) {
  const token = useAuthStore(s => s.token)
  if (token) return <Navigate to="/" replace />
  return children
}

export default function App() {
  const loadUser = useAuthStore(s => s.loadUser)

  useEffect(() => { loadUser() }, [])

  return (
    <BrowserRouter>
      <Routes>
        {/* Auth pages */}
        <Route path="/login"    element={<GuestOnly><LoginPage /></GuestOnly>} />
        <Route path="/register" element={<GuestOnly><RegisterPage /></GuestOnly>} />

        {/* Protected app */}
        <Route path="/" element={<RequireAuth><Layout /></RequireAuth>}>
          <Route index             element={<DashboardPage />} />
          <Route path="plans"      element={<PlansPage />} />
          <Route path="plans/:id"  element={<PlanDetailPage />} />
          <Route path="projects"   element={<ProjectsPage />} />
          <Route path="pomodoro"   element={<PomodoroPage />} />
          <Route path="journal"    element={<JournalPage />} />
          <Route path="flashcards" element={<FlashcardsPage />} />
          <Route path="habits"     element={<HabitsPage />} />
          <Route path="youtube"    element={<YouTubePage />} />
          <Route path="kanban"     element={<KanbanPage />} />
          <Route path="stats"      element={<StatsPage />} />
          <Route path="profile"    element={<ProfilePage />} />
          <Route path="study-plan" element={<StudyPlanPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
