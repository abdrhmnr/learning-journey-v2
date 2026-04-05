import { useQuery }    from '@tanstack/react-query'
import { BarChart3, Zap, Flame, Target, Timer, BookMarked, Layers } from 'lucide-react'
import api              from '@/lib/api'
import { useAuthStore } from '@/store/authStore'

function StatCard({ icon: Icon, label, value, color = 'primary' }) {
  const colors = {
    primary: 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400',
    amber:   'bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400',
    emerald: 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400',
    rose:    'bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400',
    blue:    'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'
  }
  return (
    <div className="stat-card">
      <div className={`w-10 h-10 rounded-xl ${colors[color]} flex items-center justify-center mb-2`}>
        <Icon size={20} />
      </div>
      <p className="stat-value">{value ?? '—'}</p>
      <p className="stat-label">{label}</p>
    </div>
  )
}

export default function StatsPage() {
  const user = useAuthStore(s => s.user)

  const { data: stats } = useQuery({
    queryKey: ['stats'],
    queryFn:  () => api.get('/stats').then(r => r.data)
  })

  const { data: pomData } = useQuery({
    queryKey: ['pomodoro-stats'],
    queryFn:  () => api.get('/pomodoro/stats').then(r => r.data)
  })

  const { data: xpData } = useQuery({
    queryKey: ['xp-milestones'],
    queryFn:  () => api.get('/xp/milestones').then(r => r.data)
  })

  const { data: cardsData } = useQuery({
    queryKey: ['flashcards'],
    queryFn:  () => api.get('/flashcards').then(r => r.data)
  })

  const cards    = cardsData?.cards || []
  const dueCards = cards.filter(c => new Date(c.nextReview) <= new Date()).length
  const milestones = xpData?.milestones || []

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="section-header">
        <div>
          <h1 className="section-title">الإحصائيات</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">نظرة شاملة على تقدمك</p>
        </div>
      </div>

      {/* XP & Level */}
      {user && (
        <div className="card p-6">
          <div className="flex items-center gap-4 mb-5">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white text-2xl font-bold shadow-lg shadow-primary-200 dark:shadow-primary-900/50">
              {user.level}
            </div>
            <div className="flex-1">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">المستوى {user.level}</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">{user.xp} XP إجمالي</p>
              <div className="flex items-center gap-3 mt-2">
                <div className="flex-1 progress-bar">
                  <div className="progress-fill" style={{ width: `${(user.xp % 500) / 500 * 100}%` }} />
                </div>
                <span className="text-xs text-slate-400">{user.xp % 500}/500</span>
              </div>
            </div>
            <div className="flex items-center gap-1.5 bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400 px-3 py-1.5 rounded-full">
              <Flame size={15} />
              <span className="text-sm font-medium">{user.streak} يوم متتالي</span>
            </div>
          </div>

          {/* Milestones */}
          <div className="space-y-2">
            <p className="text-sm font-medium text-slate-600 dark:text-slate-400 mb-3">الإنجازات</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {milestones.map(m => (
                <div key={m.xp} className={`flex items-center gap-2 p-2.5 rounded-xl border transition-all ${
                  m.achieved
                    ? 'border-primary-200 dark:border-primary-800/50 bg-primary-50 dark:bg-primary-900/20'
                    : 'border-slate-100 dark:border-slate-700 opacity-50'
                }`}>
                  <span className="text-xl">{m.icon}</span>
                  <div>
                    <p className="text-xs font-medium text-slate-800 dark:text-slate-200">{m.label}</p>
                    <p className="text-xs text-slate-400">{m.xp} XP</p>
                  </div>
                  {m.achieved && <span className="text-emerald-500 text-xs mr-auto">✓</span>}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Target}   label="مهام منجزة"    value={stats?.doneTasks}          color="emerald" />
        <StatCard icon={Timer}    label="جلسات إجمالي"  value={pomData?.totalSessions}     color="amber" />
        <StatCard icon={Timer}    label="دقائق تركيز"   value={pomData?.totalMinutes}      color="primary" />
        <StatCard icon={BookMarked} label="يوميات"      value={stats?.totalJournals}        color="rose" />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Layers}   label="Flashcards"     value={cards.length}               color="blue" />
        <StatCard icon={Layers}   label="تحتاج مراجعة"  value={dueCards}                    color="amber" />
        <StatCard icon={BarChart3} label="خطط التعلم"   value={stats?.totalPlans}           color="primary" />
        <StatCard icon={Target}   label="نسبة الإنجاز"  value={`${stats?.progress || 0}%`} color="emerald" />
      </div>

      {/* Overall progress bar */}
      {stats && (
        <div className="card p-5">
          <h3 className="font-semibold text-slate-800 dark:text-slate-200 mb-4">التقدم الكلي في المهام</h3>
          <div className="flex items-center gap-4">
            <div className="flex-1 progress-bar h-3">
              <div className="progress-fill h-full rounded-full" style={{ width: `${stats.progress}%` }} />
            </div>
            <span className="text-2xl font-bold text-primary-600 dark:text-primary-400 min-w-[3rem] text-left">
              {stats.progress}%
            </span>
          </div>
          <p className="text-sm text-slate-400 mt-2">{stats.doneTasks} من {stats.totalTasks} مهمة مكتملة</p>
        </div>
      )}
    </div>
  )
}
