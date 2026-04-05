import { useState }    from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Kanban, Trash2 } from 'lucide-react'
import api   from '@/lib/api'
import toast from 'react-hot-toast'

function AddCardModal({ columnId, onClose }) {
  const [form, setForm] = useState({ title: '', description: '', priority: 'medium' })
  const [loading, setLoading] = useState(false)
  const queryClient = useQueryClient()

  async function submit(e) {
    e.preventDefault()
    setLoading(true)
    try {
      await api.post(`/kanban/columns/${columnId}/cards`, form)
      queryClient.invalidateQueries(['kanban'])
      onClose()
    } catch {} finally { setLoading(false) }
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box max-w-sm">
        <h2 className="text-lg font-bold mb-4">بطاقة جديدة</h2>
        <form onSubmit={submit} className="space-y-3">
          <input className="input" placeholder="عنوان المهمة" value={form.title}
            onChange={e => setForm({...form, title: e.target.value})} required autoFocus />
          <textarea className="input resize-none" rows={2} placeholder="وصف (اختياري)" value={form.description}
            onChange={e => setForm({...form, description: e.target.value})} />
          <div className="flex gap-2">
            {['low','medium','high'].map(p => (
              <button key={p} type="button" onClick={() => setForm({...form, priority: p})}
                className={`flex-1 py-1.5 rounded-lg text-xs border transition-all ${
                  form.priority === p ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300' : 'border-slate-200 dark:border-slate-600 text-slate-400'
                }`}>
                {p === 'low' ? 'منخفضة' : p === 'medium' ? 'متوسطة' : 'عالية'}
              </button>
            ))}
          </div>
          <div className="flex gap-2 pt-1">
            <button type="button" className="btn-secondary flex-1 justify-center" onClick={onClose}>إلغاء</button>
            <button type="submit" className="btn-primary flex-1 justify-center" disabled={loading}>إضافة</button>
          </div>
        </form>
      </div>
    </div>
  )
}

function KanbanCard({ card, columns, boardId }) {
  const queryClient = useQueryClient()
  const PRIORITY = { low: 'badge-gray', medium: 'badge-warning', high: 'badge-danger' }
  const PRIORITY_L = { low: 'منخفضة', medium: 'متوسطة', high: 'عالية' }

  const moveMutation = useMutation({
    mutationFn: ({ columnId }) => api.patch(`/kanban/cards/${card.id}/move`, { columnId, order: 0 }),
    onSuccess:  () => queryClient.invalidateQueries(['kanban'])
  })

  const deleteMutation = useMutation({
    mutationFn: () => api.delete(`/kanban/cards/${card.id}`),
    onSuccess:  () => { queryClient.invalidateQueries(['kanban']); toast.success('تم الحذف') }
  })

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl p-3 border border-slate-100 dark:border-slate-700 shadow-sm hover:shadow-md transition-all group space-y-2">
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-medium text-slate-800 dark:text-slate-200 flex-1">{card.title}</p>
        <button className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-600 transition-all flex-shrink-0"
          onClick={() => { if (confirm('حذف البطاقة؟')) deleteMutation.mutate() }}>
          <Trash2 size={13} />
        </button>
      </div>
      {card.description && <p className="text-xs text-slate-400 line-clamp-2">{card.description}</p>}
      <div className="flex items-center justify-between">
        <span className={`badge text-xs ${PRIORITY[card.priority]}`}>{PRIORITY_L[card.priority]}</span>
        <select
          className="text-xs bg-transparent border-none outline-none text-slate-400 dark:text-slate-500 cursor-pointer"
          value={card.columnId}
          onChange={e => moveMutation.mutate({ columnId: e.target.value })}>
          {columns.map(col => <option key={col.id} value={col.id}>{col.name}</option>)}
        </select>
      </div>
    </div>
  )
}

function KanbanColumn({ column, allColumns, boardId }) {
  const [showAdd, setShowAdd] = useState(false)
  const queryClient = useQueryClient()

  const deleteMutation = useMutation({
    mutationFn: () => api.delete(`/kanban/cards/${column.id}`),
  })

  return (
    <div className="flex flex-col w-72 flex-shrink-0">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full" style={{ background: column.color }} />
          <h3 className="font-semibold text-sm text-slate-700 dark:text-slate-300">{column.name}</h3>
          <span className="badge badge-gray text-xs">{column.cards.length}</span>
        </div>
        <button className="btn-ghost p-1 text-slate-400 hover:text-primary-500" onClick={() => setShowAdd(true)}>
          <Plus size={15} />
        </button>
      </div>

      <div className="flex-1 space-y-2 min-h-20 p-2 rounded-xl bg-slate-50 dark:bg-slate-800/50">
        {column.cards.map(card => (
          <KanbanCard key={card.id} card={{ ...card, columnId: column.id }} columns={allColumns} boardId={boardId} />
        ))}
        {column.cards.length === 0 && (
          <div className="h-16 flex items-center justify-center text-xs text-slate-300 dark:text-slate-600">
            لا توجد بطاقات
          </div>
        )}
      </div>

      <button className="mt-2 w-full py-2 text-xs text-slate-400 hover:text-primary-500 flex items-center justify-center gap-1 transition-colors"
        onClick={() => setShowAdd(true)}>
        <Plus size={13} /> بطاقة جديدة
      </button>

      {showAdd && <AddCardModal columnId={column.id} onClose={() => setShowAdd(false)} />}
    </div>
  )
}

export default function KanbanPage() {
  const [showNew, setShowNew] = useState(false)
  const [boardName, setBoardName] = useState('')
  const [activeBoard, setActiveBoard] = useState(null)
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['kanban'],
    queryFn:  () => api.get('/kanban').then(r => r.data)
  })

  const createMutation = useMutation({
    mutationFn: (name) => api.post('/kanban', { name }),
    onSuccess: (res) => {
      queryClient.invalidateQueries(['kanban'])
      setActiveBoard(res.data.board.id)
      setShowNew(false)
      setBoardName('')
      toast.success('تم إنشاء اللوحة 🎯')
    }
  })

  const deleteBoardMutation = useMutation({
    mutationFn: (id) => api.delete(`/kanban/${id}`),
    onSuccess:  () => {
      queryClient.invalidateQueries(['kanban'])
      setActiveBoard(null)
      toast.success('تم الحذف')
    }
  })

  const boards  = data?.boards || []
  const current = boards.find(b => b.id === activeBoard) || boards[0]

  if (isLoading) return <div className="card p-8 animate-pulse bg-slate-100 dark:bg-slate-700 h-64" />

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="section-header">
        <h1 className="section-title">لوحة Kanban</h1>
        <button className="btn-primary" onClick={() => setShowNew(true)}><Plus size={16} /> لوحة جديدة</button>
      </div>

      {/* Board selector */}
      {boards.length > 0 && (
        <div className="flex gap-2 flex-wrap">
          {boards.map(b => (
            <button key={b.id} onClick={() => setActiveBoard(b.id)}
              className={`badge text-sm py-1.5 px-4 transition-all ${current?.id === b.id ? 'badge-primary' : 'badge-gray hover:bg-slate-200 dark:hover:bg-slate-600'}`}>
              {b.name}
            </button>
          ))}
        </div>
      )}

      {/* Create board inline */}
      {showNew && (
        <div className="card p-4 flex gap-3">
          <input className="input flex-1" placeholder="اسم اللوحة الجديدة" value={boardName}
            onChange={e => setBoardName(e.target.value)} autoFocus
            onKeyDown={e => { if (e.key === 'Enter') createMutation.mutate(boardName) }} />
          <button className="btn-primary" onClick={() => createMutation.mutate(boardName)} disabled={!boardName.trim()}>إنشاء</button>
          <button className="btn-secondary" onClick={() => setShowNew(false)}>إلغاء</button>
        </div>
      )}

      {boards.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon"><Kanban size={48} /></div>
          <p className="empty-title">لا توجد لوحات</p>
          <p className="empty-desc">أنشئ لوحة Kanban لتنظيم مهامك</p>
          <button className="btn-primary mt-4" onClick={() => setShowNew(true)}><Plus size={16} /> لوحة جديدة</button>
        </div>
      ) : current ? (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-800 dark:text-slate-200">{current.name}</h2>
            <button className="btn-danger text-xs px-3 py-1.5 gap-1"
              onClick={() => { if (confirm('حذف اللوحة؟')) deleteBoardMutation.mutate(current.id) }}>
              <Trash2 size={13} /> حذف
            </button>
          </div>
          <div className="overflow-x-auto pb-4">
            <div className="flex gap-4" style={{ minWidth: 'max-content' }}>
              {current.columns.map(col => (
                <KanbanColumn key={col.id} column={col} allColumns={current.columns} boardId={current.id} />
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
