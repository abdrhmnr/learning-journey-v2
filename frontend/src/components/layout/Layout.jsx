import { useState }       from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, BookOpen, FolderKanban, Timer,
  BookMarked, Layers, Heart, Youtube, Kanban,
  BarChart3, User, LogOut, Sun, Moon, Menu, X,
  Zap, Flame, GraduationCap
} from 'lucide-react'
import { useAuthStore }  from '@/store/authStore'
import toast             from 'react-hot-toast'

const NAV_ITEMS = [
  { to: '/',            icon: LayoutDashboard, label: 'الرئيسية' },
  { to: '/study-plan',  icon: GraduationCap,   label: 'خطة المذاكرة' },
  { to: '/plans',      icon: BookOpen,        label: 'خطط التعلم' },
  { to: '/projects',   icon: FolderKanban,    label: 'المشاريع' },
  { to: '/pomodoro',   icon: Timer,           label: 'بومودورو' },
  { to: '/journal',    icon: BookMarked,      label: 'اليوميات' },
  { to: '/flashcards', icon: Layers,          label: 'Flashcards' },
  { to: '/habits',     icon: Heart,           label: 'العادات' },
  { to: '/youtube',    icon: Youtube,         label: 'يوتيوب' },
  { to: '/kanban',     icon: Kanban,          label: 'Kanban' },
  { to: '/stats',      icon: BarChart3,       label: 'الإحصائيات' },
]

function toggleDark() {
  const html  = document.documentElement
  const isDark = html.classList.toggle('dark')
  localStorage.setItem('theme', isDark ? 'dark' : 'light')
}

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { user, logout }  = useAuthStore()
  const navigate = useNavigate()
  const isDark   = document.documentElement.classList.contains('dark')

  function handleLogout() {
    logout()
    toast.success('تم تسجيل الخروج')
    navigate('/login')
  }

  const xpToNextLevel = (user?.level || 1) * 500
  const xpProgress    = Math.min(((user?.xp || 0) % 500) / 500 * 100, 100)

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-slate-900">

      {/* ── Mobile overlay ──────────────────────── */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* ── Sidebar ─────────────────────────────── */}
      <aside className={`
        fixed lg:static inset-y-0 right-0 z-40
        w-64 bg-white dark:bg-slate-800 border-l border-slate-200 dark:border-slate-700
        flex flex-col transition-transform duration-300 lg:translate-x-0
        ${sidebarOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}
      `}>

        {/* Logo */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-700">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-primary-500 flex items-center justify-center text-white text-sm font-bold">
              ر
            </div>
            <span className="font-bold text-slate-900 dark:text-white">رحلة التعلم</span>
          </div>
          <button className="lg:hidden btn-ghost p-1" onClick={() => setSidebarOpen(false)}>
            <X size={18} />
          </button>
        </div>

        {/* User card */}
        {user && (
          <div className="mx-3 mt-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-700/50">
            <div className="flex items-center gap-2.5 mb-2">
              <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/40 flex items-center justify-center text-primary-600 dark:text-primary-400 font-bold text-sm">
                {user.name?.[0] || '؟'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate">{user.name}</p>
                <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <Zap size={11} className="text-amber-500" />
                  <span>Level {user.level}</span>
                  <Flame size={11} className="text-orange-500" />
                  <span>{user.streak} يوم</span>
                </div>
              </div>
            </div>
            {/* XP bar */}
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${xpProgress}%` }} />
            </div>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{user.xp % 500} / 500 XP</p>
          </div>
        )}

        {/* Nav */}
        <nav className="flex-1 px-3 py-3 space-y-0.5 overflow-y-auto">
          {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <Icon size={17} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Bottom actions */}
        <div className="px-3 py-3 border-t border-slate-100 dark:border-slate-700 space-y-0.5">
          <NavLink
            to="/profile"
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            onClick={() => setSidebarOpen(false)}
          >
            <User size={17} />
            <span>الملف الشخصي</span>
          </NavLink>
          <button className="nav-item w-full" onClick={toggleDark}>
            {isDark ? <Sun size={17} /> : <Moon size={17} />}
            <span>{isDark ? 'الوضع الفاتح' : 'الوضع الداكن'}</span>
          </button>
          <button className="nav-item w-full text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20" onClick={handleLogout}>
            <LogOut size={17} />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </aside>

      {/* ── Main content ─────────────────────────── */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Topbar (mobile) */}
        <header className="lg:hidden flex items-center justify-between px-4 py-3 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-primary-500 flex items-center justify-center text-white text-xs font-bold">ر</div>
            <span className="font-bold text-sm">رحلة التعلم</span>
          </div>
          <button className="btn-ghost p-1.5" onClick={() => setSidebarOpen(true)}>
            <Menu size={20} />
          </button>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          <div className="max-w-6xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
