import { useState }    from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link }         from 'react-router-dom'
import { Plus, BookOpen, Trash2, Archive, ArrowLeft } from 'lucide-react'
import api              from '@/lib/api'
import toast            from 'react-hot-toast'

const ICONS = ['📚','🎯','💻','🔬','🎨','🌍','📊','🎵','🏋️','🧠','✍️','🚀']
const COLORS = ['#6366f1','#8b5cf6','#ec4899','#f59e0b','#10b981','#3b82f6','#ef4444','#06b6d4']

function NewPlanModal({ onClose, onCreated }) {
  const [form, setForm] = useState({ name: '', icon: '📚', color: '#6366f1', description: '' })
  const [loading, setLoading] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setLoading(true)
    try {
      const { data } = await api.post('/plans', form)
      onCreated(data.plan)
      toast.success('تم إنشاء الخطة! 🎉')
      onClose()
    } catch {}
    finally { setLoading(false) }
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        <h2 className="text-lg font-bold mb-5">خطة تعلم جديدة</h2>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">اسم الخطة</label>
            <input className="input" placeholder="مثال: تعلم Python" value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">وصف (اختياري)</label>
            <textarea className="input resize-none" rows={2} placeholder="وصف قصير للخطة..."
              value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">الأيقونة</label>
            <div className="flex flex-wrap gap-2">
              {ICONS.map(ic => (
                <button key={ic} type="button"
                  onClick={() => setForm({ ...form, icon: ic })}
                  className={`w-9 h-9 rounded-lg text-lg flex items-center justify-center transition-all
                    ${form.icon === ic ? 'ring-2 ring-primary-500 bg-primary-50 dark:bg-primary-900/30 scale-110' : 'bg-slate-100 dark:bg-slate-700 hover:scale-105'}`}>
                  {ic}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">اللون</label>
            <div className="flex gap-2">
              {COLORS.map(c => (
                <button key={c} type="button"
                  onClick={() => setForm({ ...form, color: c })}
                  style={{ background: c }}
                  className={`w-7 h-7 rounded-full transition-transform hover:scale-110
                    ${form.color === c ? 'scale-125 ring-2 ring-offset-2 ring-slate-400' : ''}`}
                />
              ))}
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" className="btn-secondary flex-1 justify-center" onClick={onClose}>إلغاء</button>
            <button type="submit" className="btn-primary flex-1 justify-center" disabled={loading}>
              {loading ? 'جاري الإنشاء...' : 'إنشاء الخطة'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function PlansPage() {
  const [showNew, setShowNew]   = useState(false)
  const queryClient             = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['plans'],
    queryFn:  () => api.get('/plans').then(r => r.data)
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/plans/${id}`),
    onSuccess:  () => { queryClient.invalidateQueries(['plans']); toast.success('تم الحذف') }
  })

  const plans = data?.plans || []

  function handleCreated() { queryClient.invalidateQueries(['plans']) }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="section-header">
        <div>
          <h1 className="section-title">خطط التعلم</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{plans.length} خطة</p>
        </div>
        <button className="btn-primary" onClick={() => setShowNew(true)}>
          <Plus size={16} /> خطة جديدة
        </button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[1,2,3].map(i => <div key={i} className="card p-5 h-40 animate-pulse bg-slate-100 dark:bg-slate-700" />)}
        </div>
      ) : plans.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📚</div>
          <p className="empty-title">لا توجد خطط بعد</p>
          <p className="empty-desc">أنشئ خطتك الأولى لبدء رحلة التعلم</p>
          <button className="btn-primary mt-4" onClick={() => setShowNew(true)}>
            <Plus size={16} /> أنشئ خطتك الأولى
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {plans.map(plan => {
            const allTasks = plan.groups.flatMap(g => g.tasks)
            const done     = allTasks.filter(t => t.status === 'done').length
            const total    = allTasks.length
            const pct      = total > 0 ? Math.round(done / total * 100) : 0

            return (
              <div key={plan.id} className="card p-5 flex flex-col gap-4 hover:shadow-md transition-shadow group">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl flex items-center justify-center text-2xl"
                      style={{ background: plan.color + '22' }}>
                      {plan.icon}
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-800 dark:text-slate-200">{plan.name}</h3>
                      {plan.description && (
                        <p className="text-xs text-slate-400 mt-0.5 line-clamp-1">{plan.description}</p>
                      )}
                    </div>
                  </div>
                  <button
                    className="btn-ghost p-1.5 opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-600"
                    onClick={() => { if (confirm('حذف الخطة نهائياً؟')) deleteMutation.mutate(plan.id) }}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>

                <div>
                  <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 mb-1.5">
                    <span>{done} مكتملة من {total}</span>
                    <span className="font-medium" style={{ color: plan.color }}>{pct}%</span>
                  </div>
                  <div className="progress-bar">
                    <div className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${pct}%`, background: plan.color }} />
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400">{plan.groups.length} مجموعة</span>
                  <Link to={`/plans/${plan.id}`} className="btn-secondary text-xs px-3 py-1.5 gap-1">
                    فتح <ArrowLeft size={13} />
                  </Link>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {showNew && <NewPlanModal onClose={() => setShowNew(false)} onCreated={handleCreated} />}
    </div>
  )
}
