import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Trash2, CheckCircle2, Circle, FolderKanban } from 'lucide-react'
import api   from '@/lib/api'
import toast from 'react-hot-toast'

function NewProjectModal({ onClose }) {
  const [form, setForm] = useState({ name: '', description: '', icon: '🛠️' })
  const [loading, setLoading] = useState(false)
  const queryClient = useQueryClient()
  const ICONS = ['🛠️','💡','🚀','🎯','📱','🌐','🔧','📦','🎮','🤖']

  async function submit(e) {
    e.preventDefault()
    setLoading(true)
    try {
      await api.post('/projects', form)
      queryClient.invalidateQueries(['projects'])
      toast.success('تم إنشاء المشروع 🚀')
      onClose()
    } catch {} finally { setLoading(false) }
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        <h2 className="text-lg font-bold mb-5">مشروع جديد</h2>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">اسم المشروع</label>
            <input className="input" placeholder="مثال: تطبيق الطقس" value={form.name}
              onChange={e => setForm({...form, name: e.target.value})} required />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">وصف</label>
            <textarea className="input resize-none" rows={2} value={form.description}
              onChange={e => setForm({...form, description: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">الأيقونة</label>
            <div className="flex flex-wrap gap-2">
              {ICONS.map(ic => (
                <button key={ic} type="button" onClick={() => setForm({...form, icon: ic})}
                  className={`w-9 h-9 rounded-lg text-lg flex items-center justify-center transition-all
                    ${form.icon === ic ? 'ring-2 ring-primary-500 bg-primary-50 dark:bg-primary-900/30 scale-110' : 'bg-slate-100 dark:bg-slate-700 hover:scale-105'}`}>
                  {ic}
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" className="btn-secondary flex-1 justify-center" onClick={onClose}>إلغاء</button>
            <button type="submit" className="btn-primary flex-1 justify-center" disabled={loading}>
              {loading ? 'جاري الإنشاء...' : 'إنشاء'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function AddPhaseModal({ projectId, onClose }) {
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const queryClient = useQueryClient()

  async function submit(e) {
    e.preventDefault()
    setLoading(true)
    try {
      await api.post(`/projects/${projectId}/phases`, { name })
      queryClient.invalidateQueries(['projects'])
      onClose()
    } catch {} finally { setLoading(false) }
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box max-w-sm">
        <h2 className="text-lg font-bold mb-4">مرحلة جديدة</h2>
        <form onSubmit={submit} className="space-y-4">
          <input className="input" placeholder="اسم المرحلة" value={name}
            onChange={e => setName(e.target.value)} required autoFocus />
          <div className="flex gap-3">
            <button type="button" className="btn-secondary flex-1 justify-center" onClick={onClose}>إلغاء</button>
            <button type="submit" className="btn-primary flex-1 justify-center" disabled={loading}>إضافة</button>
          </div>
        </form>
      </div>
    </div>
  )
}

function ProjectCard({ project }) {
  const [showAddPhase, setShowAddPhase] = useState(false)
  const queryClient = useQueryClient()

  const togglePhase = useMutation({
    mutationFn: ({ id, isDone }) => api.patch(`/projects/phases/${id}`, { isDone: !isDone }),
    onSuccess: () => queryClient.invalidateQueries(['projects'])
  })

  const deleteProject = useMutation({
    mutationFn: () => api.delete(`/projects/${project.id}`),
    onSuccess: () => { queryClient.invalidateQueries(['projects']); toast.success('تم الحذف') }
  })

  const done  = project.phases.filter(p => p.isDone).length
  const total = project.phases.length
  const pct   = total > 0 ? Math.round(done / total * 100) : 0

  return (
    <div className="card p-5 space-y-4 group">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{project.icon}</span>
          <div>
            <h3 className="font-semibold text-slate-800 dark:text-slate-200">{project.name}</h3>
            {project.description && <p className="text-xs text-slate-400 mt-0.5">{project.description}</p>}
          </div>
        </div>
        <button className="btn-ghost p-1.5 opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-600"
          onClick={() => { if (confirm('حذف المشروع؟')) deleteProject.mutate() }}>
          <Trash2 size={15} />
        </button>
      </div>

      {total > 0 && (
        <div>
          <div className="flex justify-between text-xs text-slate-400 mb-1.5">
            <span>{done}/{total} مرحلة</span><span>{pct}%</span>
          </div>
          <div className="progress-bar"><div className="progress-fill" style={{ width: `${pct}%` }} /></div>
        </div>
      )}

      <div className="space-y-2">
        {project.phases.map(phase => (
          <div key={phase.id}
            className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700/50 cursor-pointer transition-colors"
            onClick={() => togglePhase.mutate({ id: phase.id, isDone: phase.isDone })}>
            {phase.isDone
              ? <CheckCircle2 size={18} className="text-emerald-500 flex-shrink-0" />
              : <Circle size={18} className="text-slate-300 dark:text-slate-600 flex-shrink-0" />}
            <span className={`text-sm ${phase.isDone ? 'line-through text-slate-400' : 'text-slate-700 dark:text-slate-300'}`}>
              {phase.name}
            </span>
          </div>
        ))}
      </div>

      <button className="w-full py-2 rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-700
        text-slate-400 hover:text-primary-600 hover:border-primary-300 dark:hover:border-primary-700 text-sm transition-all"
        onClick={() => setShowAddPhase(true)}>
        + إضافة مرحلة
      </button>

      {showAddPhase && <AddPhaseModal projectId={project.id} onClose={() => setShowAddPhase(false)} />}
    </div>
  )
}

export default function ProjectsPage() {
  const [showNew, setShowNew] = useState(false)

  const { data, isLoading } = useQuery({
    queryKey: ['projects'],
    queryFn:  () => api.get('/projects').then(r => r.data)
  })

  const projects = data?.projects || []

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="section-header">
        <div>
          <h1 className="section-title">المشاريع</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{projects.length} مشروع</p>
        </div>
        <button className="btn-primary" onClick={() => setShowNew(true)}>
          <Plus size={16} /> مشروع جديد
        </button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1,2].map(i => <div key={i} className="card p-5 h-48 animate-pulse bg-slate-100 dark:bg-slate-700" />)}
        </div>
      ) : projects.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon"><FolderKanban size={48} /></div>
          <p className="empty-title">لا توجد مشاريع</p>
          <p className="empty-desc">أنشئ مشروعك الأول وتابع مراحله</p>
          <button className="btn-primary mt-4" onClick={() => setShowNew(true)}><Plus size={16} /> مشروع جديد</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {projects.map(p => <ProjectCard key={p.id} project={p} />)}
        </div>
      )}

      {showNew && <NewProjectModal onClose={() => setShowNew(false)} />}
    </div>
  )
}
