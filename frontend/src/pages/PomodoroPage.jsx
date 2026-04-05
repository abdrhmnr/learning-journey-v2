import { useState, useEffect, useRef } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Play, Pause, RotateCcw, Coffee, Brain } from 'lucide-react'
import api   from '@/lib/api'
import toast from 'react-hot-toast'

const MODES = [
  { key: 'work',        label: 'تركيز',      minutes: 25, color: 'primary', icon: Brain },
  { key: 'short_break', label: 'استراحة قصيرة', minutes: 5, color: 'emerald', icon: Coffee },
  { key: 'long_break',  label: 'استراحة طويلة', minutes: 15, color: 'amber', icon: Coffee }
]

function formatTime(seconds) {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0')
  const s = (seconds % 60).toString().padStart(2, '0')
  return `${m}:${s}`
}

export default function PomodoroPage() {
  const [mode, setMode]           = useState(0)
  const [seconds, setSeconds]     = useState(MODES[0].minutes * 60)
  const [running, setRunning]     = useState(false)
  const [taskTitle, setTaskTitle] = useState('')
  const intervalRef               = useRef(null)
  const queryClient               = useQueryClient()
  const currentMode               = MODES[mode]

  useEffect(() => {
    setSeconds(currentMode.minutes * 60)
    setRunning(false)
    clearInterval(intervalRef.current)
  }, [mode])

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setSeconds(s => {
          if (s <= 1) {
            clearInterval(intervalRef.current)
            setRunning(false)
            if (currentMode.key === 'work') handleComplete()
            else toast.success('انتهت الاستراحة! ☕')
            return currentMode.minutes * 60
          }
          return s - 1
        })
      }, 1000)
    } else {
      clearInterval(intervalRef.current)
    }
    return () => clearInterval(intervalRef.current)
  }, [running, mode])

  const saveMutation = useMutation({
    mutationFn: (data) => api.post('/pomodoro', data),
    onSuccess:  () => {
      queryClient.invalidateQueries(['pomodoro-stats'])
      queryClient.invalidateQueries(['pomodoro-heatmap'])
      queryClient.invalidateQueries(['stats'])
    }
  })

  function handleComplete() {
    saveMutation.mutate({
      taskTitle: taskTitle || null,
      duration:  currentMode.minutes,
      type:      currentMode.key,
      date:      new Date().toISOString().split('T')[0]
    })
    toast.success('🍅 انتهت جلسة التركيز! +15 XP')
  }

  function reset() {
    setSeconds(currentMode.minutes * 60)
    setRunning(false)
    clearInterval(intervalRef.current)
  }

  const progress = 1 - seconds / (currentMode.minutes * 60)
  const radius   = 90
  const circ     = 2 * Math.PI * radius
  const dash     = circ * (1 - progress)

  const { data: statsData } = useQuery({
    queryKey: ['pomodoro-stats'],
    queryFn:  () => api.get('/pomodoro/stats').then(r => r.data)
  })

  const colors = {
    primary: { ring: '#6366f1', bg: 'bg-primary-50 dark:bg-primary-900/20', text: 'text-primary-600 dark:text-primary-400' },
    emerald: { ring: '#10b981', bg: 'bg-emerald-50 dark:bg-emerald-900/20', text: 'text-emerald-600 dark:text-emerald-400' },
    amber:   { ring: '#f59e0b', bg: 'bg-amber-50 dark:bg-amber-900/20',   text: 'text-amber-600 dark:text-amber-400' }
  }
  const c = colors[currentMode.color]

  return (
    <div className="space-y-6 animate-fade-in max-w-lg mx-auto">
      <div className="section-header">
        <h1 className="section-title">بومودورو</h1>
      </div>

      {/* Mode selector */}
      <div className="flex gap-2 bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl">
        {MODES.map((m, i) => (
          <button key={m.key} onClick={() => setMode(i)}
            className={`flex-1 py-2 px-3 rounded-xl text-sm font-medium transition-all ${
              mode === i ? 'bg-white dark:bg-slate-700 shadow-sm text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400'
            }`}>
            {m.label}
          </button>
        ))}
      </div>

      {/* Timer circle */}
      <div className="card p-8 flex flex-col items-center gap-6">
        <div className="relative">
          <svg width="220" height="220" className="rotate-[-90deg]">
            <circle cx="110" cy="110" r={radius} fill="none"
              stroke="currentColor" className="text-slate-100 dark:text-slate-700" strokeWidth="8" />
            <circle cx="110" cy="110" r={radius} fill="none"
              stroke={colors[currentMode.color].ring} strokeWidth="8"
              strokeDasharray={circ} strokeDashoffset={dash}
              strokeLinecap="round" style={{ transition: 'stroke-dashoffset 1s linear' }} />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-5xl font-bold tabular-nums text-slate-900 dark:text-white">
              {formatTime(seconds)}
            </span>
            <span className={`text-sm font-medium mt-1 ${c.text}`}>{currentMode.label}</span>
          </div>
        </div>

        {/* Task input */}
        <input className="input text-center text-sm" placeholder="اسم المهمة (اختياري)"
          value={taskTitle} onChange={e => setTaskTitle(e.target.value)} />

        {/* Controls */}
        <div className="flex gap-4">
          <button className="btn-secondary w-12 h-12 justify-center rounded-xl" onClick={reset}>
            <RotateCcw size={18} />
          </button>
          <button onClick={() => setRunning(!running)}
            className={`w-20 h-12 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all text-white shadow-sm ${
              running ? 'bg-slate-500 hover:bg-slate-600' : `bg-${currentMode.color === 'primary' ? 'primary-500 hover:bg-primary-600' : currentMode.color === 'emerald' ? 'emerald-500 hover:bg-emerald-600' : 'amber-500 hover:bg-amber-600'}`
            }`}
            style={{ background: running ? undefined : colors[currentMode.color].ring }}>
            {running ? <Pause size={20} /> : <Play size={20} />}
            <span>{running ? 'إيقاف' : 'بدء'}</span>
          </button>
        </div>
      </div>

      {/* Today's stats */}
      {statsData && (
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'جلسات اليوم', value: statsData.todaySessions, emoji: '🍅' },
            { label: 'إجمالي الجلسات', value: statsData.totalSessions, emoji: '📊' },
            { label: 'دقائق التركيز', value: statsData.totalMinutes, emoji: '⏱️' }
          ].map(s => (
            <div key={s.label} className="stat-card text-center items-center">
              <span className="text-2xl">{s.emoji}</span>
              <p className="stat-value">{s.value}</p>
              <p className="stat-label text-xs">{s.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Tips */}
      <div className="card p-4 bg-primary-50/50 dark:bg-primary-900/10 border-primary-200 dark:border-primary-800/50">
        <p className="text-sm text-primary-700 dark:text-primary-300 text-center">
          💡 اعمل 25 دقيقة، استرح 5. بعد 4 جلسات خذ استراحة 15 دقيقة
        </p>
      </div>
    </div>
  )
}
