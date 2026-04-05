import { useState }    from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, ExternalLink, Check, Trash2, Youtube } from 'lucide-react'
import api   from '@/lib/api'
import toast from 'react-hot-toast'

function AddLinkModal({ onClose }) {
  const [form, setForm] = useState({ url: '', title: '', channelName: '', playlist: '', notes: '' })
  const [loading, setLoading] = useState(false)
  const queryClient = useQueryClient()

  // Extract YouTube video ID for thumbnail
  function getThumb(url) {
    const m = url.match(/(?:v=|\/embed\/|\.be\/)([a-zA-Z0-9_-]{11})/)
    return m ? `https://img.youtube.com/vi/${m[1]}/mqdefault.jpg` : null
  }

  async function submit(e) {
    e.preventDefault()
    setLoading(true)
    try {
      const thumb = getThumb(form.url)
      await api.post('/youtube', { ...form, thumbnail: thumb })
      queryClient.invalidateQueries(['youtube'])
      toast.success('تمت الإضافة ✅')
      onClose()
    } catch {} finally { setLoading(false) }
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        <h2 className="text-lg font-bold mb-5">إضافة فيديو / قائمة تشغيل</h2>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">رابط YouTube</label>
            <input className="input" type="url" placeholder="https://youtube.com/watch?v=..." value={form.url}
              onChange={e => setForm({...form, url: e.target.value})} required dir="ltr" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">العنوان</label>
            <input className="input" placeholder="عنوان الفيديو أو الكورس" value={form.title}
              onChange={e => setForm({...form, title: e.target.value})} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">القناة</label>
              <input className="input" placeholder="اسم القناة" value={form.channelName}
                onChange={e => setForm({...form, channelName: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">قائمة التشغيل</label>
              <input className="input" placeholder="اسم الـ Playlist" value={form.playlist}
                onChange={e => setForm({...form, playlist: e.target.value})} />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">ملاحظات</label>
            <textarea className="input resize-none" rows={2} value={form.notes}
              onChange={e => setForm({...form, notes: e.target.value})} />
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

export default function YouTubePage() {
  const [showNew, setShowNew]     = useState(false)
  const [filter, setFilter]       = useState('all')
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['youtube'],
    queryFn:  () => api.get('/youtube').then(r => r.data)
  })

  const toggleMutation = useMutation({
    mutationFn: ({ id, isWatched }) => api.patch(`/youtube/${id}`, { isWatched: !isWatched }),
    onSuccess:  () => queryClient.invalidateQueries(['youtube'])
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/youtube/${id}`),
    onSuccess:  () => { queryClient.invalidateQueries(['youtube']); toast.success('تم الحذف') }
  })

  const links    = data?.links || []
  const filtered = filter === 'all' ? links : filter === 'watched' ? links.filter(l => l.isWatched) : links.filter(l => !l.isWatched)
  const watched  = links.filter(l => l.isWatched).length

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="section-header">
        <div>
          <h1 className="section-title">متابعة يوتيوب</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{watched}/{links.length} تمت المشاهدة</p>
        </div>
        <button className="btn-primary" onClick={() => setShowNew(true)}><Plus size={16} /> إضافة</button>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl w-fit">
        {[['all','الكل'], ['unwatched','لم يُشاهَد'], ['watched','تمت المشاهدة']].map(([k, l]) => (
          <button key={k} onClick={() => setFilter(k)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
              filter === k ? 'bg-white dark:bg-slate-700 shadow-sm text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400'
            }`}>{l}</button>
        ))}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1,2,3].map(i => <div key={i} className="card h-56 animate-pulse bg-slate-100 dark:bg-slate-700" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon"><Youtube size={48} /></div>
          <p className="empty-title">لا توجد فيديوهات</p>
          <p className="empty-desc">أضف فيديوهاتك ومتابعتها</p>
          <button className="btn-primary mt-4" onClick={() => setShowNew(true)}><Plus size={16} /> إضافة فيديو</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(link => (
            <div key={link.id} className={`card overflow-hidden group hover:shadow-md transition-all ${link.isWatched ? 'opacity-75' : ''}`}>
              {link.thumbnail ? (
                <div className="relative">
                  <img src={link.thumbnail} alt={link.title} className="w-full h-36 object-cover" />
                  {link.isWatched && (
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                      <div className="w-10 h-10 rounded-full bg-emerald-500 flex items-center justify-center">
                        <Check size={20} className="text-white" />
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className={`h-36 flex items-center justify-center ${link.isWatched ? 'bg-emerald-50 dark:bg-emerald-900/10' : 'bg-red-50 dark:bg-red-900/10'}`}>
                  <Youtube size={40} className={link.isWatched ? 'text-emerald-400' : 'text-red-400'} />
                </div>
              )}
              <div className="p-4 space-y-2">
                <p className="font-medium text-slate-800 dark:text-slate-200 text-sm line-clamp-2">{link.title}</p>
                {link.channelName && <p className="text-xs text-slate-400">{link.channelName}</p>}
                {link.playlist && <span className="badge badge-primary text-xs">{link.playlist}</span>}
                {link.notes && <p className="text-xs text-slate-400 line-clamp-1">{link.notes}</p>}
                <div className="flex gap-2 pt-1">
                  <a href={link.url} target="_blank" rel="noopener noreferrer" className="btn-ghost text-xs px-2 py-1.5 gap-1">
                    <ExternalLink size={12} /> فتح
                  </a>
                  <button onClick={() => toggleMutation.mutate({ id: link.id, isWatched: link.isWatched })}
                    className={`btn text-xs px-2 py-1.5 gap-1 flex-1 justify-center ${link.isWatched ? 'btn-secondary' : 'btn-primary'}`}>
                    {link.isWatched ? '↩ إلغاء' : <><Check size={12} /> تمت</>}
                  </button>
                  <button className="btn-ghost p-1.5 text-red-400 hover:text-red-600 opacity-0 group-hover:opacity-100"
                    onClick={() => { if (confirm('حذف؟')) deleteMutation.mutate(link.id) }}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showNew && <AddLinkModal onClose={() => setShowNew(false)} />}
    </div>
  )
}
