import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, RotateCcw, ChevronLeft, ChevronRight, Layers, Trash2 } from 'lucide-react'
import api   from '@/lib/api'
import toast from 'react-hot-toast'

function NewCardModal({ onClose }) {
  const [form, setForm] = useState({ front: '', back: '', deck: 'General' })
  const [loading, setLoading] = useState(false)
  const queryClient = useQueryClient()

  async function submit(e) {
    e.preventDefault()
    setLoading(true)
    try {
      await api.post('/flashcards', form)
      queryClient.invalidateQueries(['flashcards'])
      toast.success('تمت إضافة البطاقة ✅')
      onClose()
    } catch {} finally { setLoading(false) }
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        <h2 className="text-lg font-bold mb-5">بطاقة جديدة</h2>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">المجموعة (Deck)</label>
            <input className="input" placeholder="مثال: Python, JavaScript..." value={form.deck}
              onChange={e => setForm({...form, deck: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">السؤال (الوجه الأمامي)</label>
            <textarea className="input resize-none" rows={3} placeholder="ما هو الـ closure في JavaScript؟"
              value={form.front} onChange={e => setForm({...form, front: e.target.value})} required />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">الإجابة (الوجه الخلفي)</label>
            <textarea className="input resize-none" rows={3} placeholder="الـ closure هو دالة تتذكر بيئتها..."
              value={form.back} onChange={e => setForm({...form, back: e.target.value})} required />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" className="btn-secondary flex-1 justify-center" onClick={onClose}>إلغاء</button>
            <button type="submit" className="btn-primary flex-1 justify-center" disabled={loading}>
              {loading ? 'جاري الإضافة...' : 'إضافة البطاقة'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function ReviewMode({ cards, onDone }) {
  const [idx, setIdx]     = useState(0)
  const [flipped, setFlipped] = useState(false)
  const queryClient = useQueryClient()

  const reviewMutation = useMutation({
    mutationFn: ({ id, quality }) => api.patch(`/flashcards/${id}/review`, { quality }),
    onSuccess:  () => queryClient.invalidateQueries(['flashcards'])
  })

  if (!cards.length) return (
    <div className="empty-state">
      <div className="empty-icon">🎉</div>
      <p className="empty-title">أحسنت! لا توجد بطاقات للمراجعة الآن</p>
      <button className="btn-primary mt-4" onClick={onDone}>العودة</button>
    </div>
  )

  const card = cards[idx]
  const isLast = idx === cards.length - 1

  function handleRate(quality) {
    reviewMutation.mutate({ id: card.id, quality })
    if (isLast) { onDone(); toast.success('انتهت المراجعة! 🎉') }
    else { setIdx(i => i + 1); setFlipped(false) }
  }

  return (
    <div className="max-w-lg mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <button className="btn-ghost" onClick={onDone}><ChevronRight size={18} /> رجوع</button>
        <span className="text-sm text-slate-500">{idx + 1} / {cards.length}</span>
      </div>

      {/* Progress */}
      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${(idx / cards.length) * 100}%` }} />
      </div>

      {/* Card */}
      <div
        className={`card p-8 min-h-64 flex flex-col items-center justify-center text-center cursor-pointer
          transition-all duration-300 hover:shadow-lg select-none ${flipped ? 'bg-primary-50 dark:bg-primary-900/20' : ''}`}
        onClick={() => setFlipped(!flipped)}
      >
        {!flipped ? (
          <>
            <p className="text-xs text-slate-400 mb-4 uppercase tracking-wider">السؤال — انقر للإجابة</p>
            <p className="text-lg font-medium text-slate-800 dark:text-slate-200 leading-relaxed">{card.front}</p>
          </>
        ) : (
          <>
            <p className="text-xs text-primary-400 mb-4 uppercase tracking-wider">الإجابة</p>
            <p className="text-lg font-medium text-slate-800 dark:text-slate-200 leading-relaxed">{card.back}</p>
          </>
        )}
      </div>

      {/* Rating buttons (only after flip) */}
      {flipped && (
        <div className="grid grid-cols-4 gap-2 animate-slide-up">
          {[
            { quality: 0, label: 'مجدداً',  class: 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border-red-200 dark:border-red-800/50' },
            { quality: 1, label: 'صعب',     class: 'bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400 border-orange-200 dark:border-orange-800/50' },
            { quality: 2, label: 'جيد',     class: 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-800/50' },
            { quality: 3, label: 'سهل',     class: 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/50' }
          ].map(r => (
            <button key={r.quality} onClick={() => handleRate(r.quality)}
              className={`py-3 rounded-xl text-sm font-medium border transition-all hover:scale-105 ${r.class}`}>
              {r.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default function FlashcardsPage() {
  const [showNew, setShowNew]       = useState(false)
  const [reviewing, setReviewing]   = useState(false)
  const [selectedDeck, setSelectedDeck] = useState('all')
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['flashcards'],
    queryFn:  () => api.get('/flashcards').then(r => r.data)
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/flashcards/${id}`),
    onSuccess:  () => { queryClient.invalidateQueries(['flashcards']); toast.success('تم الحذف') }
  })

  const cards    = data?.cards || []
  const decks    = ['all', ...new Set(cards.map(c => c.deck))]
  const dueCards = cards.filter(c => new Date(c.nextReview) <= new Date())
  const filtered = selectedDeck === 'all' ? cards : cards.filter(c => c.deck === selectedDeck)

  if (reviewing) return <ReviewMode cards={dueCards} onDone={() => setReviewing(false)} />

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="section-header">
        <div>
          <h1 className="section-title">Flashcards</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{cards.length} بطاقة</p>
        </div>
        <div className="flex gap-2">
          {dueCards.length > 0 && (
            <button className="btn-secondary gap-1.5" onClick={() => setReviewing(true)}>
              <RotateCcw size={15} /> مراجعة ({dueCards.length})
            </button>
          )}
          <button className="btn-primary" onClick={() => setShowNew(true)}><Plus size={16} /> بطاقة جديدة</button>
        </div>
      </div>

      {/* Due banner */}
      {dueCards.length > 0 && (
        <div className="card p-4 bg-amber-50 dark:bg-amber-900/10 border-amber-200 dark:border-amber-800/50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🔔</span>
            <div>
              <p className="font-medium text-amber-800 dark:text-amber-200">{dueCards.length} بطاقة تحتاج مراجعة</p>
              <p className="text-xs text-amber-600 dark:text-amber-400">راجعها الآن للحفاظ على معدل التعلم</p>
            </div>
          </div>
          <button className="btn-primary bg-amber-500 hover:bg-amber-600" onClick={() => setReviewing(true)}>
            مراجعة الآن
          </button>
        </div>
      )}

      {/* Deck filter */}
      {decks.length > 1 && (
        <div className="flex gap-2 flex-wrap">
          {decks.map(d => (
            <button key={d} onClick={() => setSelectedDeck(d)}
              className={`badge text-sm py-1 px-3 transition-all ${selectedDeck === d ? 'badge-primary' : 'badge-gray hover:bg-slate-200 dark:hover:bg-slate-600'}`}>
              {d === 'all' ? 'الكل' : d}
              {d !== 'all' && <span className="mr-1 opacity-60">{cards.filter(c => c.deck === d).length}</span>}
            </button>
          ))}
        </div>
      )}

      {/* Cards grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1,2,3,4].map(i => <div key={i} className="card p-5 h-32 animate-pulse bg-slate-100 dark:bg-slate-700" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon"><Layers size={48} /></div>
          <p className="empty-title">لا توجد بطاقات</p>
          <p className="empty-desc">أضف بطاقاتك للبدء في التعلم بأسلوب Spaced Repetition</p>
          <button className="btn-primary mt-4" onClick={() => setShowNew(true)}><Plus size={16} /> بطاقة جديدة</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map(card => {
            const isDue = new Date(card.nextReview) <= new Date()
            return (
              <div key={card.id} className="card p-4 group hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-3">
                  <span className="badge badge-gray text-xs">{card.deck}</span>
                  <div className="flex items-center gap-2">
                    {isDue && <span className="badge badge-warning text-xs">مراجعة</span>}
                    <button className="opacity-0 group-hover:opacity-100 btn-ghost p-1 text-red-400 hover:text-red-600"
                      onClick={() => { if (confirm('حذف البطاقة؟')) deleteMutation.mutate(card.id) }}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <p className="text-sm font-medium text-slate-800 dark:text-slate-200 mb-2 line-clamp-2">{card.front}</p>
                <p className="text-xs text-slate-400 line-clamp-2">{card.back}</p>
                <div className="flex items-center gap-2 mt-3">
                  <div className="flex gap-1">
                    {[1,2,3].map(i => (
                      <div key={i} className={`w-2 h-2 rounded-full ${card.reviewCount >= i ? 'bg-primary-500' : 'bg-slate-200 dark:bg-slate-700'}`} />
                    ))}
                  </div>
                  <span className="text-xs text-slate-400">{card.reviewCount} مراجعات</span>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {showNew && <NewCardModal onClose={() => setShowNew(false)} />}
    </div>
  )
}
