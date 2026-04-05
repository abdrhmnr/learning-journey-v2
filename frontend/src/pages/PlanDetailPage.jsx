import { useState }    from 'react'
import { useParams, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  ArrowRight, Plus, Check, Trash2, ChevronDown, ChevronUp,
  Link2, Tag, Flag, Pencil, Circle, CheckCircle2
} from 'lucide-react'
import api   from '@/lib/api'
import toast from 'react-hot-toast'

const PRIORITY_STYLES = {
  low:    { label: 'منخفضة', class: 'badge-gray' },
  medium: { label: 'متوسطة', class: 'badge-warning' },
  high:   { label: 'عالية',  class: 'badge-danger' }
}

// ── Add Task Modal ────────────────────────────────────────
function AddTaskModal({ groupId, onClose, onAdded }) {
  const [form, setForm] = useState({ title: '', description: '', priority: 'medium', notes: '' })
  const [loading, setLoading] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setLoading(true)
    try {
      const { data } = await api.post('/tasks', { ...form, groupId })
      onAdded(data.task)
      toast.success('تم إضافة المهمة ✅')
      onClose()
    } catch {} finally { setLoading(false) }
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        <h2 className="text-lg font-bold mb-5">مهمة جديدة</h2>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">عنوان المهمة</label>
            <input className="input" placeholder="مثال: تعلم الـ async/await" value={form.title}
              onChange={e => setForm({...form, title: e.target.value})} required />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">وصف (اختياري)</label>
            <textarea className="input resize-none" rows={2} value={form.description}
              onChange={e => setForm({...form, description: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">الأولوية</label>
            <div className="flex gap-2">
              {['low','medium','high'].map(p => (
                <button key={p} type="button"
                  onClick={() => setForm({...form, priority: p})}
                  className={`flex-1 py-1.5 rounded-lg text-sm border transition-all ${
                    form.priority === p
                      ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 font-medium'
                      : 'border-slate-200 dark:border-slate-600 text-slate-500'
                  }`}>
                  {PRIORITY_STYLES[p].label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">ملاحظات (Markdown)</label>
            <textarea className="input resize-none font-mono text-xs" rows={3} value={form.notes}
              onChange={e => setForm({...form, notes: e.target.value})} placeholder="## ملاحظات&#10;- نقطة 1" />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" className="btn-secondary flex-1 justify-center" onClick={onClose}>إلغاء</button>
            <button type="submit" className="btn-primary flex-1 justify-center" disabled={loading}>
              {loading ? 'جاري الإضافة...' : 'إضافة المهمة'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ── Task item ─────────────────────────────────────────────
function TaskItem({ task, onToggle, onDelete }) {
  const [expanded, setExpanded] = useState(false)
  const isDone = task.status === 'done'

  return (
    <div className={`group border rounded-xl transition-all duration-200 ${
      isDone
        ? 'border-emerald-200 dark:border-emerald-800/50 bg-emerald-50/50 dark:bg-emerald-900/10'
        : 'border-slate-100 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-slate-200 dark:hover:border-slate-600'
    }`}>
      <div className="flex items-center gap-3 p-3">
        <button
          onClick={() => onToggle(task.id)}
          className={`flex-shrink-0 transition-all ${isDone ? 'text-emerald-500' : 'text-slate-300 dark:text-slate-600 hover:text-primary-400'}`}
        >
          {isDone ? <CheckCircle2 size={20} /> : <Circle size={20} />}
        </button>

        <div className="flex-1 min-w-0">
          <p className={`text-sm font-medium ${isDone ? 'line-through text-slate-400' : 'text-slate-800 dark:text-slate-200'}`}>
            {task.title}
          </p>
          {task.description && (
            <p className="text-xs text-slate-400 mt-0.5 truncate">{task.description}</p>
          )}
        </div>

        <div className="flex items-center gap-1.5 flex-shrink-0">
          <span className={`badge ${PRIORITY_STYLES[task.priority]?.class || 'badge-gray'} hidden sm:flex`}>
            {PRIORITY_STYLES[task.priority]?.label}
          </span>
          {(task.notes || task.tags?.length > 0) && (
            <button className="btn-ghost p-1" onClick={() => setExpanded(!expanded)}>
              {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
          )}
          <button
            className="btn-ghost p-1 opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-600"
            onClick={() => onDelete(task.id)}
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {expanded && (
        <div className="px-4 pb-3 border-t border-slate-100 dark:border-slate-700/50 pt-3 animate-fade-in">
          {task.notes && (
            <pre className="text-xs text-slate-500 dark:text-slate-400 whitespace-pre-wrap font-sans leading-relaxed">
              {task.notes}
            </pre>
          )}
          {task.tags?.length > 0 && (
            <div className="flex gap-1.5 mt-2 flex-wrap">
              {task.tags.map((t, i) => (
                <span key={i} className="badge badge-primary"><Tag size={10} />{t}</span>
              ))}
            </div>
          )}
          {task.links?.length > 0 && (
            <div className="flex gap-2 mt-2 flex-wrap">
              {task.links.map((l, i) => (
                <a key={i} href={l.url} target="_blank" rel="noopener noreferrer"
                  className="badge badge-gray gap-1 hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors">
                  <Link2 size={10} />{l.title || l.url}
                </a>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// ── Group section ─────────────────────────────────────────
function GroupSection({ group, planId }) {
  const [showAdd, setShowAdd] = useState(false)
  const queryClient = useQueryClient()

  const toggleMutation = useMutation({
    mutationFn: (id) => api.patch(`/tasks/${id}/complete`),
    onSuccess:  () => queryClient.invalidateQueries(['plan', planId])
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/tasks/${id}`),
    onSuccess:  () => { queryClient.invalidateQueries(['plan', planId]); toast.success('تم الحذف') }
  })

  const done  = group.tasks.filter(t => t.status === 'done').length
  const total = group.tasks.length
  const pct   = total > 0 ? Math.round(done / total * 100) : 0

  return (
    <div className="card p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-slate-800 dark:text-slate-200">{group.name}</h3>
          <p className="text-xs text-slate-400 mt-0.5">{done}/{total} مهمة</p>
        </div>
        <div className="flex items-center gap-3">
          {total > 0 && (
            <div className="w-24">
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${pct}%` }} />
              </div>
              <p className="text-xs text-slate-400 text-left mt-1">{pct}%</p>
            </div>
          )}
          <button className="btn-primary text-xs px-3 py-1.5 gap-1" onClick={() => setShowAdd(true)}>
            <Plus size={13} /> مهمة
          </button>
        </div>
      </div>

      {group.tasks.length === 0 ? (
        <p className="text-center py-6 text-slate-400 text-sm">لا توجد مهام — أضف أولى مهامك</p>
      ) : (
        <div className="space-y-2">
          {group.tasks.map(task => (
            <TaskItem
              key={task.id}
              task={task}
              onToggle={(id) => toggleMutation.mutate(id)}
              onDelete={(id) => { if (confirm('حذف المهمة؟')) deleteMutation.mutate(id) }}
            />
          ))}
        </div>
      )}

      {showAdd && (
        <AddTaskModal
          groupId={group.id}
          onClose={() => setShowAdd(false)}
          onAdded={() => queryClient.invalidateQueries(['plan', planId])}
        />
      )}
    </div>
  )
}

// ── Main page ─────────────────────────────────────────────
export default function PlanDetailPage() {
  const { id } = useParams()
  const [showAddGroup, setShowAddGroup] = useState(false)
  const [newGroupName, setNewGroupName] = useState('')
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['plan', id],
    queryFn:  () => api.get('/plans').then(r => r.data.plans.find(p => p.id === id))
  })

  const addGroupMutation = useMutation({
    mutationFn: (name) => api.post(`/plans/${id}/groups`, { name }),
    onSuccess:  () => {
      queryClient.invalidateQueries(['plan', id])
      queryClient.invalidateQueries(['plans'])
      setNewGroupName('')
      setShowAddGroup(false)
      toast.success('تم إضافة المجموعة')
    }
  })

  if (isLoading) return <div className="animate-pulse space-y-4">{[1,2].map(i => <div key={i} className="card p-5 h-48 bg-slate-100 dark:bg-slate-700" />)}</div>
  if (!data) return <div className="empty-state"><p className="empty-title">الخطة غير موجودة</p></div>

  const allTasks = data.groups.flatMap(g => g.tasks)
  const done     = allTasks.filter(t => t.status === 'done').length
  const pct      = allTasks.length > 0 ? Math.round(done / allTasks.length * 100) : 0

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <Link to="/plans" className="btn-ghost text-sm gap-1 mb-4 inline-flex">
          <ArrowRight size={14} /> العودة للخطط
        </Link>
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl"
            style={{ background: (data.color || '#6366f1') + '22' }}>
            {data.icon}
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{data.name}</h1>
            {data.description && <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">{data.description}</p>}
            <div className="flex items-center gap-3 mt-2">
              <div className="flex-1 max-w-xs progress-bar">
                <div className="progress-fill" style={{ width: `${pct}%` }} />
              </div>
              <span className="text-sm font-medium text-primary-600 dark:text-primary-400">{pct}%</span>
              <span className="text-sm text-slate-400">{done}/{allTasks.length}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Groups */}
      {data.groups.map(group => (
        <GroupSection key={group.id} group={group} planId={id} />
      ))}

      {/* Add group */}
      {showAddGroup ? (
        <div className="card p-4 flex gap-3">
          <input
            className="input flex-1"
            placeholder="اسم المجموعة (مثال: الشهر الأول)"
            value={newGroupName}
            onChange={e => setNewGroupName(e.target.value)}
            autoFocus
            onKeyDown={e => { if (e.key === 'Enter') addGroupMutation.mutate(newGroupName) }}
          />
          <button className="btn-primary" onClick={() => addGroupMutation.mutate(newGroupName)} disabled={!newGroupName.trim()}>
            إضافة
          </button>
          <button className="btn-secondary" onClick={() => setShowAddGroup(false)}>إلغاء</button>
        </div>
      ) : (
        <button className="w-full card p-4 flex items-center justify-center gap-2 text-slate-400 hover:text-primary-600 hover:border-primary-300 dark:hover:border-primary-700 transition-all border-dashed border-2 border-slate-200 dark:border-slate-700 bg-transparent hover:bg-primary-50/50 dark:hover:bg-primary-900/10"
          onClick={() => setShowAddGroup(true)}>
          <Plus size={18} /> إضافة مجموعة جديدة
        </button>
      )}
    </div>
  )
}
