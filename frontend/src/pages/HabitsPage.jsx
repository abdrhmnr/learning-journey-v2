// HabitsPage.jsx
import { useState }    from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Flame, Trash2, Heart } from 'lucide-react'
import api   from '@/lib/api'
import toast from 'react-hot-toast'

function NewHabitModal({ onClose }) {
  const [form, setForm] = useState({ name: '', icon: '⭐', color: '#6366f1' })
  const [loading, setLoading] = useState(false)
  const queryClient = useQueryClient()
  const ICONS  = ['⭐','💪','📚','🏃','💧','🧘','🎯','✍️','🎵','🌱']
  const COLORS = ['#6366f1','#8b5cf6','#ec4899','#f59e0b','#10b981','#3b82f6','#ef4444']

  async function submit(e) {
    e.preventDefault()
    setLoading(true)
    try {
      await api.post('/habits', form)
      queryClient.invalidateQueries(['habits'])
      toast.success('تم إضافة العادة ✅')
      onClose()
    } catch {} finally { setLoading(false) }
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        <h2 className="text-lg font-bold mb-5">عادة جديدة</h2>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">اسم العادة</label>
            <input className="input" placeholder="مثال: القراءة اليومية" value={form.name}
              onChange={e => setForm({...form, name: e.target.value})} required />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">الأيقونة</label>
            <div className="flex flex-wrap gap-2">
              {ICONS.map(ic => (
                <button key={ic} type="button" onClick={() => setForm({...form, icon: ic})}
                  className={`w-9 h-9 rounded-lg text-lg flex items-center justify-center transition-all
                    ${form.icon === ic ? 'ring-2 ring-primary-500 bg-primary-50 dark:bg-primary-900/30 scale-110' : 'bg-slate-100 dark:bg-slate-700'}`}>
                  {ic}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">اللون</label>
            <div className="flex gap-2">
              {COLORS.map(c => (
                <button key={c} type="button" onClick={() => setForm({...form, color: c})}
                  style={{ background: c }}
                  className={`w-7 h-7 rounded-full transition-transform hover:scale-110 ${form.color === c ? 'scale-125 ring-2 ring-offset-2 ring-slate-400' : ''}`} />
              ))}
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" className="btn-secondary flex-1 justify-center" onClick={onClose}>إلغاء</button>
            <button type="submit" className="btn-primary flex-1 justify-center" disabled={loading}>إضافة</button>
          </div>
        </form>
      </div>
    </div>
  )
}

export function HabitsPage() {
  const [showNew, setShowNew] = useState(false)
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['habits'],
    queryFn:  () => api.get('/habits').then(r => r.data)
  })

  const toggleMutation = useMutation({
    mutationFn: (id) => api.patch(`/habits/${id}/toggle`),
    onSuccess:  () => queryClient.invalidateQueries(['habits'])
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/habits/${id}`),
    onSuccess:  () => { queryClient.invalidateQueries(['habits']); toast.success('تم الحذف') }
  })

  const habits = data?.habits || []

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="section-header">
        <div>
          <h1 className="section-title">العادات اليومية</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{habits.filter(h => h.doneToday).length}/{habits.length} اليوم</p>
        </div>
        <button className="btn-primary" onClick={() => setShowNew(true)}><Plus size={16} /> عادة جديدة</button>
      </div>

      {isLoading ? (
        <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="card p-4 h-16 animate-pulse bg-slate-100 dark:bg-slate-700" />)}</div>
      ) : habits.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon"><Heart size={48} /></div>
          <p className="empty-title">لا توجد عادات</p>
          <p className="empty-desc">أضف عاداتك اليومية وتابع تقدمك</p>
          <button className="btn-primary mt-4" onClick={() => setShowNew(true)}><Plus size={16} /> عادة جديدة</button>
        </div>
      ) : (
        <div className="space-y-3">
          {habits.map(habit => (
            <div key={habit.id}
              className={`card p-4 flex items-center gap-4 transition-all group ${habit.doneToday ? 'border-emerald-200 dark:border-emerald-800/50 bg-emerald-50/30 dark:bg-emerald-900/5' : ''}`}>
              <button
                onClick={() => toggleMutation.mutate(habit.id)}
                className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl transition-all hover:scale-110 flex-shrink-0 ${
                  habit.doneToday ? 'ring-2 ring-emerald-400 shadow-sm shadow-emerald-200' : 'opacity-60 hover:opacity-100'
                }`}
                style={{ background: habit.color + '22' }}>
                {habit.icon}
              </button>
              <div className="flex-1">
                <p className={`font-medium ${habit.doneToday ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-800 dark:text-slate-200'}`}>
                  {habit.name}
                </p>
                {habit.doneToday && <p className="text-xs text-emerald-500 mt-0.5">✓ تم اليوم +10 XP</p>}
              </div>
              <button className="opacity-0 group-hover:opacity-100 btn-ghost p-1.5 text-red-400 hover:text-red-600"
                onClick={() => { if (confirm('حذف العادة؟')) deleteMutation.mutate(habit.id) }}>
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
      )}

      {showNew && <NewHabitModal onClose={() => setShowNew(false)} />}
    </div>
  )
}

export default HabitsPage
