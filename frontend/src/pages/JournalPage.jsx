import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { format, subDays } from 'date-fns'
import { Save, BookMarked, Smile } from 'lucide-react'
import api   from '@/lib/api'
import toast from 'react-hot-toast'

const MOODS = [
  { value: 1, emoji: '😔', label: 'سيء' },
  { value: 2, emoji: '😕', label: 'مقبول' },
  { value: 3, emoji: '😐', label: 'عادي' },
  { value: 4, emoji: '😊', label: 'جيد' },
  { value: 5, emoji: '😄', label: 'ممتاز' }
]

export default function JournalPage() {
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'))
  const [content, setContent]           = useState('')
  const [mood, setMood]                 = useState(null)
  const [preview, setPreview]           = useState(false)
  const [dirty, setDirty]               = useState(false)
  const queryClient = useQueryClient()

  const { data: entry, isLoading } = useQuery({
    queryKey: ['journal', selectedDate],
    queryFn:  () => api.get(`/journal/${selectedDate}`).then(r => r.data.entry)
  })

  useEffect(() => {
    if (entry) {
      setContent(entry.content || '')
      setMood(entry.mood || null)
    } else {
      setContent('')
      setMood(null)
    }
    setDirty(false)
  }, [entry, selectedDate])

  const saveMutation = useMutation({
    mutationFn: () => api.post('/journal', { date: selectedDate, content, mood, tags: [] }),
    onSuccess: () => {
      queryClient.invalidateQueries(['journal', selectedDate])
      queryClient.invalidateQueries(['stats'])
      setDirty(false)
      toast.success('تم الحفظ ✅')
    }
  })

  // Recent dates
  const recentDates = Array.from({ length: 7 }, (_, i) =>
    format(subDays(new Date(), i), 'yyyy-MM-dd')
  )

  function handleContentChange(val) {
    setContent(val)
    setDirty(true)
  }

  // Simple markdown render
  function renderMd(text) {
    return text
      .replace(/^### (.+)$/gm, '<h3 class="text-base font-bold mt-3 mb-1">$1</h3>')
      .replace(/^## (.+)$/gm, '<h2 class="text-lg font-bold mt-4 mb-2">$1</h2>')
      .replace(/^# (.+)$/gm, '<h1 class="text-xl font-bold mt-4 mb-2">$1</h1>')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/^- (.+)$/gm, '<li class="mr-4 list-disc">$1</li>')
      .replace(/`(.+?)`/g, '<code class="bg-slate-100 dark:bg-slate-700 px-1 rounded text-xs font-mono">$1</code>')
      .replace(/\n/g, '<br/>')
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="section-header">
        <div>
          <h1 className="section-title">اليوميات</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">سجّل تقدمك يومياً</p>
        </div>
        <div className="flex gap-2">
          <button className={`btn-secondary text-sm ${preview ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600' : ''}`}
            onClick={() => setPreview(!preview)}>
            {preview ? '✏️ تحرير' : '👁️ معاينة'}
          </button>
          <button className="btn-primary" onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending || !dirty}>
            <Save size={15} /> {saveMutation.isPending ? 'جاري الحفظ...' : 'حفظ'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar - date picker */}
        <div className="lg:col-span-1 space-y-3">
          <div className="card p-4">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-3">اختر التاريخ</p>
            <input type="date" className="input text-sm" value={selectedDate}
              max={format(new Date(), 'yyyy-MM-dd')}
              onChange={e => setSelectedDate(e.target.value)} />
          </div>

          <div className="card p-4">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-3">الأيام الأخيرة</p>
            <div className="space-y-1">
              {recentDates.map(date => (
                <button key={date}
                  onClick={() => setSelectedDate(date)}
                  className={`w-full text-right px-3 py-2 rounded-lg text-sm transition-colors ${
                    selectedDate === date
                      ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 font-medium'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-700/50 text-slate-600 dark:text-slate-400'
                  }`}>
                  {date === format(new Date(), 'yyyy-MM-dd') ? 'اليوم' : date}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Main editor */}
        <div className="lg:col-span-3 space-y-4">
          {/* Mood */}
          <div className="card p-4">
            <div className="flex items-center gap-2 mb-3">
              <Smile size={16} className="text-primary-500" />
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">كيف حالك اليوم؟</p>
            </div>
            <div className="flex gap-3">
              {MOODS.map(m => (
                <button key={m.value} onClick={() => { setMood(m.value); setDirty(true) }}
                  title={m.label}
                  className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${
                    mood === m.value
                      ? 'bg-primary-50 dark:bg-primary-900/30 ring-2 ring-primary-500 scale-110'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-700/50 hover:scale-105'
                  }`}>
                  <span className="text-2xl">{m.emoji}</span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">{m.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Editor / Preview */}
          <div className="card p-5">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                {format(new Date(selectedDate + 'T00:00:00'), 'EEEE d MMMM yyyy')}
              </p>
              {dirty && <span className="text-xs text-amber-500">• غير محفوظ</span>}
            </div>

            {preview ? (
              <div className="min-h-64 text-sm text-slate-700 dark:text-slate-300 leading-relaxed md-content"
                dangerouslySetInnerHTML={{ __html: content ? renderMd(content) : '<p class="text-slate-400">لا يوجد محتوى...</p>' }} />
            ) : (
              <textarea
                className="w-full min-h-64 bg-transparent border-none outline-none resize-none text-sm
                  text-slate-800 dark:text-slate-200 placeholder-slate-300 dark:placeholder-slate-600 leading-relaxed font-mono"
                placeholder="اكتب يومياتك هنا...&#10;&#10;## ماذا تعلمت اليوم؟&#10;&#10;## ما الذي أنجزته؟&#10;&#10;## خطتي للغد"
                value={content}
                onChange={e => handleContentChange(e.target.value)}
              />
            )}
          </div>

          {/* Markdown cheatsheet */}
          {!preview && (
            <div className="flex gap-3 flex-wrap">
              {[['# عنوان','h1'],['## عنوان','h2'],['**غامق**','bold'],['*مائل*','italic'],['- قائمة','list'],['`كود`','code']].map(([ex]) => (
                <button key={ex} className="badge badge-gray hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors font-mono text-xs"
                  onClick={() => { setContent(c => c + '\n' + ex); setDirty(true) }}>
                  {ex}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
