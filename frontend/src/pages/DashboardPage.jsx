import { useQuery }    from '@tanstack/react-query'
import { Link }         from 'react-router-dom'
import {
  BookOpen, Timer, BookMarked, Layers,
  TrendingUp, Zap, Flame, Target, ArrowLeft
} from 'lucide-react'
import api              from '@/lib/api'
import { useAuthStore } from '@/store/authStore'
import { format, subDays, eachDayOfInterval } from 'date-fns'

// ── Heatmap ───────────────────────────────────────────────
function Heatmap({ data = {} }) {
  const days = eachDayOfInterval({ start: subDays(new Date(), 89), end: new Date() })
  const max  = Math.max(...Object.values(data), 1)
  const getColor = (count) => {
    if (!count) return 'bg-slate-100 dark:bg-slate-700'
    const pct = count / max
    if (pct < 0.25) return 'bg-primary-200 dark:bg-primary-800'
    if (pct < 0.5)  return 'bg-primary-400 dark:bg-primary-600'
    if (pct < 0.75) return 'bg-primary-500 dark:bg-primary-500'
    return 'bg-primary-600 dark:bg-primary-400'
  }
  return (
    <div className="flex gap-1 flex-wrap">
      {days.map(day => {
        const key   = format(day, 'yyyy-MM-dd')
        const count = data[key] || 0
        return (
          <div
            key={key}
            className={`w-3 h-3 rounded-sm ${getColor(count)} transition-colors`}
            title={`${key}: ${count} جلسة`}
          />
        )
      })}
    </div>
  )
}

// ── Quick stat card ───────────────────────────────────────
function StatCard({ icon: Icon, label, value, color = 'primary', to }) {
  const colors = {
    primary: 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400',
    amber:   'bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400',
    emerald: 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400',
    rose:    'bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400',
  }
  const content = (
    <div className="stat-card hover:shadow-md transition-shadow">
      <div className={`w-10 h-10 rounded-xl ${colors[color]} flex items-center justify-center mb-3`}>
        <Icon size={20} />
      </div>
      <p className="stat-value">{value ?? '—'}</p>
      <p className="stat-label">{label}</p>
    </div>
  )
  return to ? <Link to={to}>{content}</Link> : content
}

export default function DashboardPage() {
  const user = useAuthStore(s => s.user)

  const { data: stats } = useQuery({
    queryKey: ['stats'],
    queryFn:  () => api.get('/stats').then(r => r.data)
  })

  const { data: heatmapData } = useQuery({
    queryKey: ['pomodoro-heatmap'],
    queryFn:  () => api.get('/pomodoro/heatmap').then(r => r.data.heatmap)
  })

  const { data: plansData } = useQuery({
    queryKey: ['plans-summary'],
    queryFn:  () => api.get('/plans').then(r => r.data)
  })

  const plans = plansData?.plans?.slice(0, 3) || []

  return (
    <div className="space-y-6 animate-fade-in">

      {/* Welcome */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            مرحباً، {user?.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            {new Date().toLocaleDateString('ar-EG', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
        {user && (
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-300 px-3 py-1.5 rounded-full text-sm font-medium">
              <Flame size={15} />
              <span>{user.streak} يوم</span>
            </div>
            <div className="flex items-center gap-1.5 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 px-3 py-1.5 rounded-full text-sm font-medium">
              <Zap size={15} />
              <span>{user.xp} XP</span>
            </div>
          </div>
        )}
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Target}    label="المهام المنجزة"   value={stats?.doneTasks}      color="emerald" to="/plans" />
        <StatCard icon={BookOpen}  label="خطط التعلم"       value={stats?.totalPlans}      color="primary" to="/plans" />
        <StatCard icon={Timer}     label="جلسات اليوم"      value={stats?.todaySessions}   color="amber"   to="/pomodoro" />
        <StatCard icon={BookMarked} label="يوميات مكتوبة"  value={stats?.totalJournals}   color="rose"    to="/journal" />
      </div>

      {/* Overall progress */}
      {stats && stats.totalTasks > 0 && (
        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <TrendingUp size={18} className="text-primary-500" />
              <h2 className="font-semibold text-slate-800 dark:text-slate-200">التقدم الكلي</h2>
            </div>
            <span className="text-lg font-bold text-primary-600 dark:text-primary-400">{stats.progress}%</span>
          </div>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${stats.progress}%` }} />
          </div>
          <p className="text-xs text-slate-400 mt-2">{stats.doneTasks} من {stats.totalTasks} مهمة مكتملة</p>
        </div>
      )}

      {/* Activity Heatmap */}
      <div className="card p-5">
        <div className="flex items-center gap-2 mb-4">
          <Timer size={18} className="text-primary-500" />
          <h2 className="font-semibold text-slate-800 dark:text-slate-200">نشاط الـ 90 يوم الماضية</h2>
        </div>
        <Heatmap data={heatmapData} />
        <div className="flex items-center gap-2 mt-3 text-xs text-slate-400">
          <span>أقل</span>
          <div className="flex gap-1">
            {['bg-slate-100 dark:bg-slate-700','bg-primary-200','bg-primary-400','bg-primary-500','bg-primary-600'].map((c,i) => (
              <div key={i} className={`w-3 h-3 rounded-sm ${c}`} />
            ))}
          </div>
          <span>أكثر</span>
        </div>
      </div>

      {/* Recent plans */}
      {plans.length > 0 && (
        <div className="card p-5">
          <div className="section-header">
            <div className="flex items-center gap-2">
              <BookOpen size={18} className="text-primary-500" />
              <h2 className="font-semibold text-slate-800 dark:text-slate-200">خطط التعلم</h2>
            </div>
            <Link to="/plans" className="btn-ghost text-sm gap-1">
              عرض الكل <ArrowLeft size={14} />
            </Link>
          </div>
          <div className="space-y-3">
            {plans.map(plan => {
              const allTasks  = plan.groups.flatMap(g => g.tasks)
              const done      = allTasks.filter(t => t.status === 'done').length
              const total     = allTasks.length
              const pct       = total > 0 ? Math.round(done / total * 100) : 0
              return (
                <Link key={plan.id} to={`/plans/${plan.id}`} className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                  <span className="text-2xl">{plan.icon}</span>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-slate-800 dark:text-slate-200 truncate">{plan.name}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="flex-1 progress-bar">
                        <div className="progress-fill" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="text-xs text-slate-400 whitespace-nowrap">{done}/{total}</span>
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      )}

      {/* XP milestones */}
      {user && (
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Zap size={18} className="text-amber-500" />
            <h2 className="font-semibold text-slate-800 dark:text-slate-200">مستوى الخبرة</h2>
          </div>
          <div className="flex items-center gap-4 mb-4">
            <div className="w-14 h-14 rounded-2xl bg-primary-100 dark:bg-primary-900/40 flex items-center justify-center">
              <span className="text-2xl font-bold text-primary-600 dark:text-primary-400">{user.level}</span>
            </div>
            <div className="flex-1">
              <p className="text-sm text-slate-500 mb-1">المستوى {user.level}</p>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${(user.xp % 500) / 500 * 100}%` }} />
              </div>
              <p className="text-xs text-slate-400 mt-1">{user.xp % 500} / 500 XP للمستوى التالي</p>
            </div>
          </div>
          <div className="flex gap-2 flex-wrap">
            {[
              { xp: 100, label: '🌱 مبتدئ' }, { xp: 500, label: '📚 متعلم' },
              { xp: 1000, label: '🚀 متقدم' }, { xp: 2500, label: '⭐ خبير' }
            ].map(m => (
              <div key={m.xp} className={`badge ${user.xp >= m.xp ? 'badge-primary' : 'badge-gray'}`}>
                {m.label}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
