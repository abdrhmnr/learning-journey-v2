import { useState, useEffect, useRef, useCallback } from 'react'
import {
  Upload, Play, Pause, RotateCcw, ChevronDown, ChevronUp,
  CheckCircle2, Circle, BookOpen, Timer, Flame, Plus,
  FolderOpen, Video, Clock, Award, Zap, X, ChevronRight,
  FileText, SkipForward, Volume2
} from 'lucide-react'

// ─── Study Plan Data (extracted from AI-ENGINEER folder) ──────────────────────
const DEFAULT_PLAN = {
  title: "خطة مذاكرة AI Engineer",
  description: "مستخرجة من /Volumes/dt/AI-ENGINEER — 597 مجلد، 6718 ملف",
  phases: [
    {
      id: "phase_1", title: "الأساسيات الرياضية والإحصاء", icon: "📐",
      color: "#6366f1", duration: "4-6 أسابيع", order: 1,
      courses: [
        {
          id: "c1_1", title: "الرياضيات الأساسية", folder: "01_Math_Basics",
          videos: [
            { id:"v1_1_1", title:"Absolute Function - Even & Odd Functions", done:false, minutes:45 },
            { id:"v1_1_2", title:"Exponential & Logarithmic Functions", done:false, minutes:50 },
            { id:"v1_1_3", title:"Functions", done:false, minutes:40 },
            { id:"v1_1_4", title:"Basic Table and Rules of Differentiation", done:false, minutes:55 },
            { id:"v1_1_5", title:"Additional Notes on Differentiation", done:false, minutes:35 }
          ]
        },
        {
          id: "c1_2", title: "الاحتمالات والإحصاء", folder: "01_Probability",
          videos: [
            { id:"v1_2_1", title:"Using R to calculate Normal, Chi Squared, t Values", done:false, minutes:40 },
            { id:"v1_2_2", title:"Using R in Point Estimation", done:false, minutes:35 },
            { id:"v1_2_3", title:"Hypothesis Testing with Minitab", done:false, minutes:45 },
            { id:"v1_2_4", title:"Confidence Intervals", done:false, minutes:30 },
            { id:"v1_2_5", title:"Bayesian Probability and Coherence", done:false, minutes:25 }
          ]
        },
        {
          id: "c1_3", title: "Coursera: Bayesian Statistics", folder: "01_Basics/Coursera",
          videos: [
            { id:"v1_3_1", title:"Course Introduction", done:false, minutes:20 },
            { id:"v1_3_2", title:"Probability and Bayes Theorem", done:false, minutes:45 },
            { id:"v1_3_3", title:"Conjugate Priors", done:false, minutes:50 },
            { id:"v1_3_4", title:"Statistical Inference - Frequentist vs Bayesian", done:false, minutes:55 },
            { id:"v1_3_5", title:"Posterior Intervals", done:false, minutes:40 },
            { id:"v1_3_6", title:"Linear Regression - Bayesian Approach", done:false, minutes:60 }
          ]
        }
      ]
    },
    {
      id: "phase_2", title: "Machine Learning — Stanford CS229", icon: "🤖",
      color: "#8b5cf6", duration: "6-8 أسابيع", order: 2,
      courses: [
        {
          id: "c2_1", title: "Stanford CS229 Machine Learning", folder: "02_CS229_Machine_Learning",
          videos: [
            { id:"v2_1_1",  title:"Lecture 1 - Welcome", done:false, minutes:75 },
            { id:"v2_1_2",  title:"Lecture 2 - Linear Regression", done:false, minutes:75 },
            { id:"v2_1_3",  title:"Lecture 3 - Locally Weighted & Logistic Regression", done:false, minutes:80 },
            { id:"v2_1_4",  title:"Lecture 4 - Perceptron & GLMs", done:false, minutes:75 },
            { id:"v2_1_5",  title:"Lecture 5 - GDA & Naive Bayes", done:false, minutes:80 },
            { id:"v2_1_6",  title:"Lecture 6 - Support Vector Machines", done:false, minutes:80 },
            { id:"v2_1_7",  title:"Lecture 7 - Kernels", done:false, minutes:75 },
            { id:"v2_1_8",  title:"Lecture 8 - Data Splits & Cross-Validation", done:false, minutes:75 },
            { id:"v2_1_9",  title:"Lecture 9 - Approximation/Estimation Error", done:false, minutes:75 },
            { id:"v2_1_10", title:"Lecture 10 - Decision Trees & Ensemble Methods", done:false, minutes:80 },
            { id:"v2_1_11", title:"Lecture 11 - Introduction to Neural Networks", done:false, minutes:80 },
            { id:"v2_1_12", title:"Lecture 12 - Backprop & Improving Neural Networks", done:false, minutes:80 },
            { id:"v2_1_13", title:"Lecture 13 - Debugging ML Models & Error Analysis", done:false, minutes:75 },
            { id:"v2_1_14", title:"Lecture 14 - Expectation-Maximization Algorithms", done:false, minutes:80 },
            { id:"v2_1_15", title:"Lecture 15 - EM Algorithm & Factor Analysis", done:false, minutes:75 },
            { id:"v2_1_16", title:"Lecture 16 - Independent Components Analysis", done:false, minutes:75 },
            { id:"v2_1_17", title:"Lecture 17 - MDPs & Value/Policy Iteration", done:false, minutes:80 },
            { id:"v2_1_18", title:"Lecture 18 - Continuous State MDPs", done:false, minutes:80 },
            { id:"v2_1_19", title:"Lecture 19 - Reward Model & Linear Dynamical System", done:false, minutes:75 },
            { id:"v2_1_20", title:"Lecture 20 - RL Debugging and Diagnostics", done:false, minutes:75 }
          ]
        },
        {
          id: "c2_2", title: "ML للمبتدئين (عملي)", folder: "00_Loose_Files_Root",
          videos: [
            { id:"v2_2_1", title:"Machine Learning Course for Beginners", done:false, minutes:240 },
            { id:"v2_2_2", title:"Machine Learning for Everybody – Full Course", done:false, minutes:180 },
            { id:"v2_2_3", title:"Machine Learning With Python Full Course 2023", done:false, minutes:300 },
            { id:"v2_2_4", title:"Machine Learning & Neural Networks without Libraries", done:false, minutes:200 }
          ]
        }
      ]
    },
    {
      id: "phase_3", title: "Deep Learning — Stanford CS230", icon: "🧠",
      color: "#ec4899", duration: "6-8 أسابيع", order: 3,
      courses: [
        {
          id: "c3_1", title: "Stanford CS230 Deep Learning", folder: "03_CS230_Deep_Learning",
          videos: [
            { id:"v3_1_1",  title:"Lecture 1 - Class Introduction & Logistics (Andrew Ng)", done:false, minutes:90 },
            { id:"v3_1_2",  title:"Lecture 2 - Deep Learning Intuition", done:false, minutes:90 },
            { id:"v3_1_3",  title:"Lecture 3 - Full-Cycle Deep Learning Projects", done:false, minutes:90 },
            { id:"v3_1_4",  title:"Lecture 4 - Adversarial Attacks / GANs", done:false, minutes:90 },
            { id:"v3_1_5",  title:"Lecture 5 - AI + Healthcare", done:false, minutes:85 },
            { id:"v3_1_6",  title:"Lecture 6 - Deep Learning on Graphs", done:false, minutes:90 },
            { id:"v3_1_7",  title:"Lecture 7 - Interpretability of Neural Networks", done:false, minutes:85 },
            { id:"v3_1_8",  title:"Lecture 8 - Career Advice / Reading Research Papers", done:false, minutes:80 },
            { id:"v3_1_9",  title:"Lecture 9 - Deep Reinforcement Learning", done:false, minutes:90 },
            { id:"v3_1_10", title:"Lecture 10 - Chatbots / Closing Remarks", done:false, minutes:70 }
          ]
        },
        {
          id: "c3_2", title: "PyTorch & TensorFlow عملي", folder: "00_Loose_Files_Root",
          videos: [
            { id:"v3_2_1", title:"PyTorch for Deep Learning & Machine Learning – Full Course", done:false, minutes:360 },
            { id:"v3_2_2", title:"Deep Learning for Computer Vision with Python and TensorFlow", done:false, minutes:300 },
            { id:"v3_2_3", title:"Understanding Deep Learning – Book Reading Ch1+2", done:false, minutes:60 },
            { id:"v3_2_4", title:"Understanding Deep Learning – Shallow Neural Networks", done:false, minutes:65 },
            { id:"v3_2_5", title:"Understanding Deep Learning – Deep Neural Networks", done:false, minutes:70 }
          ]
        }
      ]
    },
    {
      id: "phase_4", title: "Computer Vision — Stanford CS231N", icon: "👁️",
      color: "#f59e0b", duration: "4-5 أسابيع", order: 4,
      courses: [
        {
          id: "c4_1", title: "Stanford CS231N Computer Vision", folder: "05_CS231N_Computer_Vision",
          videos: [
            { id:"v4_1_1", title:"Lecture 10 - Video Understanding", done:false, minutes:90 },
            { id:"v4_1_2", title:"Lecture 13 - Generative Models 1", done:false, minutes:90 },
            { id:"v4_1_3", title:"Lecture 15 - 3D Vision", done:false, minutes:85 },
            { id:"v4_1_4", title:"Lecture 16 - Vision and Language", done:false, minutes:90 },
            { id:"v4_1_5", title:"Lecture 17 - Robot Learning", done:false, minutes:85 }
          ]
        },
        {
          id: "c4_2", title: "Computer Vision تطبيقي", folder: "00_Loose_Files_Root",
          videos: [
            { id:"v4_2_1", title:"Face Recognition with Real Time Database - 2 Hour Course", done:false, minutes:120 },
            { id:"v4_2_2", title:"OpenCV / Python - مكتبة الذكاء الاصطناعي", done:false, minutes:90 },
            { id:"v4_2_3", title:"Sign Language Detection - LSTM Deep Learning Model", done:false, minutes:90 },
            { id:"v4_2_4", title:"Tensorflow Object Detection in 5 Hours - 3 Projects", done:false, minutes:300 }
          ]
        }
      ]
    },
    {
      id: "phase_5", title: "LLMs من الصفر — Stanford CS336", icon: "💬",
      color: "#10b981", duration: "5-6 أسابيع", order: 5,
      courses: [
        {
          id: "c5_1", title: "Stanford CS336 — Language Modeling from Scratch", folder: "04_CS336_LLMs_From_Scratch",
          videos: [
            { id:"v5_1_1", title:"Lec. 2 - Pytorch, Resource Accounting", done:false, minutes:90 },
            { id:"v5_1_2", title:"Lec. 3 - Architectures, Hyperparameters", done:false, minutes:90 },
            { id:"v5_1_3", title:"Lecture 5 - GPUs", done:false, minutes:85 },
            { id:"v5_1_4", title:"Lecture 10 - Inference", done:false, minutes:80 }
          ]
        },
        {
          id: "c5_2", title: "Mini RAG Project", folder: "05_mini_rag",
          videos: [
            { id:"v5_2_1", title:"RAG System Introduction", done:false, minutes:30 },
            { id:"v5_2_2", title:"Building RAG Pipeline", done:false, minutes:45 },
            { id:"v5_2_3", title:"Vector Databases", done:false, minutes:40 },
            { id:"v5_2_4", title:"Embeddings & Retrieval", done:false, minutes:35 }
          ]
        },
        {
          id: "c5_3", title: "APIs & Integration", folder: "00_Loose_Files_Root",
          videos: [
            { id:"v5_3_1", title:"APIs for Beginners - How to use an API (Full Course)", done:false, minutes:120 },
            { id:"v5_3_2", title:"Python API Development - Comprehensive Course", done:false, minutes:360 },
            { id:"v5_3_3", title:"Python FastAPI Crash Course", done:false, minutes:60 },
            { id:"v5_3_4", title:"Python REST API Tutorial - Flask REST API", done:false, minutes:45 }
          ]
        }
      ]
    },
    {
      id: "phase_6", title: "Data Engineering", icon: "🔧",
      color: "#3b82f6", duration: "4-6 أسابيع", order: 6,
      courses: [
        {
          id: "c6_1", title: "Big Data & PySpark", folder: "07_Data_Engineering",
          videos: [
            { id:"v6_1_1", title:"Big Data Engineering Full Course Part 1 - 17 Hours", done:false, minutes:1020 },
            { id:"v6_1_2", title:"Big Data Engineering Full Course Part 2 - 17 Hours", done:false, minutes:1020 },
            { id:"v6_1_3", title:"Big Data Full Course 2022", done:false, minutes:300 },
            { id:"v6_1_4", title:"PySpark Full Course 2023", done:false, minutes:240 },
            { id:"v6_1_5", title:"SQL Data Warehouse from Scratch - Full Project", done:false, minutes:180 }
          ]
        },
        {
          id: "c6_2", title: "SQL & Python", folder: "07_Data_Engineering",
          videos: [
            { id:"v6_2_1", title:"SQL for Data Analysis", done:false, minutes:90 },
            { id:"v6_2_2", title:"SQL for Data Analytics - Learn SQL in 4 Hours", done:false, minutes:240 },
            { id:"v6_2_3", title:"Complete Python Pandas Data Science Tutorial", done:false, minutes:90 },
            { id:"v6_2_4", title:"Python Data Visualization Tutorial", done:false, minutes:120 }
          ]
        }
      ]
    },
    {
      id: "phase_7", title: "Production & MLOps", icon: "🚀",
      color: "#ef4444", duration: "4-5 أسابيع", order: 7,
      courses: [
        {
          id: "c7_1", title: "Docker & Kubernetes", folder: "07_Production",
          videos: [
            { id:"v7_1_1", title:"Docker Crash Course for Absolute Beginners", done:false, minutes:60 },
            { id:"v7_1_2", title:"Docker and Kubernetes - العلبة دي فيها سوعبان", done:false, minutes:90 }
          ]
        },
        {
          id: "c7_2", title: "Model Drift & Monitoring", folder: "07_Production",
          videos: [
            { id:"v7_2_1", title:"AWS re:Invent 2020 - Detect ML Model Drift in Production", done:false, minutes:45 },
            { id:"v7_2_2", title:"Concept Drift - Monitoring Model Quality in Streaming ML", done:false, minutes:40 },
            { id:"v7_2_3", title:"Drift Detection with Evidently AI", done:false, minutes:35 },
            { id:"v7_2_4", title:"Drift Detection - An Introduction with Seldon", done:false, minutes:30 },
            { id:"v7_2_5", title:"ML Drift - How to Identify Issues Before They Become Problems", done:false, minutes:50 }
          ]
        },
        {
          id: "c7_3", title: "Git & DevOps", folder: "00_Loose_Files_Root",
          videos: [
            { id:"v7_3_1", title:"Git and GitHub - شخبط وانت متطمن", done:false, minutes:90 },
            { id:"v7_3_2", title:"كورس تعلم Git & GitHub في ساعة", done:false, minutes:60 },
            { id:"v7_3_3", title:"CMD - Command Prompt Training for IT Professionals", done:false, minutes:120 }
          ]
        }
      ]
    },
    {
      id: "phase_8", title: "مشاريع تطبيقية ختامية", icon: "🏗️",
      color: "#06b6d4", duration: "4-6 أسابيع", order: 8,
      courses: [
        {
          id: "c8_1", title: "مشاريع ML عملية", folder: "06_Projects",
          videos: [
            { id:"v8_1_1", title:"Air Quality Index Prediction in Python", done:false, minutes:30 },
            { id:"v8_1_2", title:"Diabetes Prediction in Machine Learning using Python", done:false, minutes:25 },
            { id:"v8_1_3", title:"FAKE NEWS DETECTION Using Machine Learning", done:false, minutes:30 },
            { id:"v8_1_4", title:"HEART DISEASE DETECTION using Machine Learning", done:false, minutes:25 },
            { id:"v8_1_5", title:"Image Classification using CNN", done:false, minutes:35 }
          ]
        },
        {
          id: "c8_2", title: "Data Analyst Portfolio", folder: "00_Loose_Files_Root",
          videos: [
            { id:"v8_2_1", title:"Data Analyst Portfolio Project - Complete Project Start to End", done:false, minutes:120 },
            { id:"v8_2_2", title:"Tableau Full Course - Learn Tableau in 6 Hours", done:false, minutes:360 },
            { id:"v8_2_3", title:"Harvard CS50's Artificial Intelligence with Python – Full Course", done:false, minutes:480 }
          ]
        }
      ]
    }
  ]
}

// ─── Pomodoro Timer Component ─────────────────────────────────────────────────
function PomodoroTimer({ video, onClose, onSessionComplete }) {
  const WORK = 25 * 60
  const BREAK = 5 * 60
  const [mode, setMode]         = useState('work') // work | break
  const [seconds, setSeconds]   = useState(WORK)
  const [running, setRunning]   = useState(false)
  const [sessions, setSessions] = useState(0)
  const [totalTime, setTotalTime] = useState(0) // seconds studied this session
  const intervalRef = useRef(null)
  const totalRef    = useRef(null)

  // total time counter
  useEffect(() => {
    if (running) {
      totalRef.current = setInterval(() => setTotalTime(t => t + 1), 1000)
    } else {
      clearInterval(totalRef.current)
    }
    return () => clearInterval(totalRef.current)
  }, [running])

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setSeconds(s => {
          if (s <= 1) {
            clearInterval(intervalRef.current)
            setRunning(false)
            if (mode === 'work') {
              const newSessions = sessions + 1
              setSessions(newSessions)
              onSessionComplete && onSessionComplete(newSessions)
              setMode('break')
              setSeconds(BREAK)
            } else {
              setMode('work')
              setSeconds(WORK)
            }
            return 0
          }
          return s - 1
        })
      }, 1000)
    } else {
      clearInterval(intervalRef.current)
    }
    return () => clearInterval(intervalRef.current)
  }, [running, mode, sessions])

  function fmt(s) {
    return `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`
  }

  function fmtTotal(s) {
    const h = Math.floor(s / 3600)
    const m = Math.floor((s % 3600) / 60)
    const sec = s % 60
    return h > 0 ? `${h}:${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')}` : `${m}:${String(sec).padStart(2,'0')}`
  }

  const total = mode === 'work' ? WORK : BREAK
  const pct   = ((total - seconds) / total) * 100
  const r = 52, circ = 2 * Math.PI * r

  return (
    <div className="fixed bottom-6 left-6 z-50 w-72 animate-slide-up">
      <div className={`rounded-2xl shadow-2xl border overflow-hidden ${
        mode === 'work'
          ? 'bg-slate-900 border-primary-500/30'
          : 'bg-emerald-950 border-emerald-500/30'
      }`}>
        {/* Header */}
        <div className={`px-4 py-3 flex items-center justify-between border-b ${
          mode === 'work' ? 'border-primary-500/20' : 'border-emerald-500/20'
        }`}>
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full animate-pulse ${mode === 'work' ? 'bg-primary-400' : 'bg-emerald-400'}`} />
            <span className="text-xs font-medium text-white/80">
              {mode === 'work' ? '🍅 وقت التركيز' : '☕ استراحة'}
            </span>
          </div>
          <button onClick={onClose} className="text-white/40 hover:text-white/80 transition-colors">
            <X size={14} />
          </button>
        </div>

        {/* Video title */}
        <div className="px-4 py-2 bg-white/5">
          <p className="text-xs text-white/60 truncate">{video?.title || 'جلسة دراسية'}</p>
        </div>

        {/* Timer circle */}
        <div className="flex flex-col items-center py-5 gap-3">
          <div className="relative">
            <svg width="128" height="128" className="rotate-[-90deg]">
              <circle cx="64" cy="64" r={r} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="6" />
              <circle cx="64" cy="64" r={r} fill="none"
                stroke={mode === 'work' ? '#818cf8' : '#34d399'}
                strokeWidth="6" strokeLinecap="round"
                strokeDasharray={circ}
                strokeDashoffset={circ * (1 - pct / 100)}
                style={{ transition: 'stroke-dashoffset 1s linear' }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold tabular-nums text-white">{fmt(seconds)}</span>
              <span className="text-xs text-white/50">{mode === 'work' ? 'دقيقة' : 'استراحة'}</span>
            </div>
          </div>

          {/* Stats */}
          <div className="flex items-center gap-4 text-xs">
            <div className="flex items-center gap-1 text-white/60">
              <Flame size={11} className="text-orange-400" />
              <span>{sessions} جلسات</span>
            </div>
            <div className="flex items-center gap-1 text-white/60">
              <Clock size={11} className="text-blue-400" />
              <span>{fmtTotal(totalTime)}</span>
            </div>
          </div>

          {/* Controls */}
          <div className="flex gap-2">
            <button
              onClick={() => { setSeconds(mode === 'work' ? WORK : BREAK); setRunning(false) }}
              className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/70 transition-all">
              <RotateCcw size={13} />
            </button>
            <button
              onClick={() => setRunning(!running)}
              className={`w-16 h-8 rounded-lg flex items-center justify-center gap-1.5 text-xs font-medium text-white transition-all ${
                mode === 'work'
                  ? 'bg-primary-500 hover:bg-primary-400'
                  : 'bg-emerald-500 hover:bg-emerald-400'
              }`}>
              {running ? <Pause size={13} /> : <Play size={13} />}
              {running ? 'إيقاف' : 'بدء'}
            </button>
            <button
              onClick={() => { setMode(mode === 'work' ? 'break' : 'work'); setSeconds(mode === 'work' ? BREAK : WORK); setRunning(false) }}
              className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/70 transition-all">
              <SkipForward size={13} />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Import Modal ─────────────────────────────────────────────────────────────
function ImportModal({ onImport, onClose }) {
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const fileRef = useRef(null)

  function parseTreeFile(content) {
    const lines = content.split('\n')
    const phases = []
    let currentPhase = null
    let currentCourse = null

    const videoExtensions = ['.mp4', '.mkv', '.webm', '.wmv', '.avi']

    lines.forEach(line => {
      const name = line.replace(/^[│├└─\s]+/, '').trim()
      if (!name) return

      const isVideo = videoExtensions.some(ext => name.toLowerCase().endsWith(ext))
      const isFolder = !name.includes('.') || name.endsWith('_Root') || name.startsWith('0')
      const depth = (line.match(/│/g) || []).length

      if (isFolder && depth === 0 && /^\d/.test(name) && !name.includes('.')) {
        currentPhase = {
          id: `phase_${phases.length + 1}`,
          title: name.replace(/^\d+_/, '').replace(/_/g, ' '),
          icon: '📁', color: '#6366f1',
          duration: '4 أسابيع',
          order: phases.length + 1,
          courses: []
        }
        phases.push(currentPhase)
      } else if (isFolder && depth === 1 && currentPhase) {
        currentCourse = {
          id: `c${currentPhase.id}_${currentPhase.courses.length + 1}`,
          title: name.replace(/_/g, ' '),
          folder: name,
          videos: []
        }
        currentPhase.courses.push(currentCourse)
      } else if (isVideo && currentCourse) {
        const cleanTitle = name.replace(/\[.*?\]/g, '').replace(/\.\w+$/, '').replace(/_/g, ' ').trim()
        currentCourse.videos.push({
          id: `v_${Date.now()}_${Math.random()}`,
          title: cleanTitle,
          done: false,
          minutes: 45
        })
      }
    })

    return phases.filter(p => p.courses.length > 0 || true)
  }

  function handleFile(e) {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = ev => {
      try {
        const content = ev.target.result
        if (file.name.endsWith('.json')) {
          const parsed = JSON.parse(content)
          onImport(parsed)
        } else {
          // tree text file
          const phases = parseTreeFile(content)
          onImport({ title: 'خطة مستوردة', description: `من: ${file.name}`, phases })
        }
        onClose()
      } catch(err) {
        setError('خطأ في قراءة الملف')
      }
    }
    reader.readAsText(file)
  }

  function handleJson() {
    try {
      const parsed = JSON.parse(text)
      onImport(parsed)
      onClose()
    } catch {
      setError('JSON غير صالح')
    }
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box max-w-lg">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold">استيراد خطة دراسية</h2>
          <button onClick={onClose} className="btn-ghost p-1"><X size={18} /></button>
        </div>

        <div className="space-y-4">
          {/* File upload */}
          <div>
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">رفع ملف tree.txt أو plan.json</p>
            <button
              onClick={() => fileRef.current?.click()}
              className="w-full border-2 border-dashed border-slate-200 dark:border-slate-600 rounded-xl p-6 text-center hover:border-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/10 transition-all group">
              <Upload size={24} className="mx-auto mb-2 text-slate-400 group-hover:text-primary-500" />
              <p className="text-sm text-slate-500 dark:text-slate-400">اختر ملف tree.txt أو plan.json</p>
              <p className="text-xs text-slate-400 mt-1">أو اسحب وأفلت</p>
            </button>
            <input ref={fileRef} type="file" accept=".txt,.json" className="hidden" onChange={handleFile} />
          </div>

          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700" />
            <span className="text-xs text-slate-400">أو</span>
            <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700" />
          </div>

          {/* JSON paste */}
          <div>
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">لصق JSON مباشرة</p>
            <textarea className="input font-mono text-xs resize-none" rows={6}
              placeholder='{"title":"...", "phases":[...]}'
              value={text} onChange={e => { setText(e.target.value); setError('') }} />
            {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
          </div>

          <div className="flex gap-3">
            <button className="btn-secondary flex-1 justify-center" onClick={onClose}>إلغاء</button>
            <button className="btn-primary flex-1 justify-center" onClick={handleJson} disabled={!text.trim()}>استيراد</button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Video Item ───────────────────────────────────────────────────────────────
function VideoItem({ video, onToggle, onPlay, isPlaying }) {
  return (
    <div className={`group flex items-center gap-3 p-2.5 rounded-xl transition-all cursor-pointer ${
      isPlaying
        ? 'bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800/50'
        : video.done
          ? 'opacity-60 hover:opacity-80'
          : 'hover:bg-slate-50 dark:hover:bg-slate-700/40'
    }`}>
      <button
        onClick={(e) => { e.stopPropagation(); onToggle(video.id) }}
        className={`flex-shrink-0 transition-all ${video.done ? 'text-emerald-500' : 'text-slate-300 dark:text-slate-600 hover:text-primary-400'}`}>
        {video.done ? <CheckCircle2 size={17} /> : <Circle size={17} />}
      </button>

      <div className="flex-1 min-w-0" onClick={() => onPlay(video)}>
        <p className={`text-sm ${video.done ? 'line-through text-slate-400' : 'text-slate-700 dark:text-slate-300'} truncate`}>
          {video.title}
        </p>
      </div>

      <div className="flex items-center gap-2 flex-shrink-0">
        {video.minutes && (
          <span className="text-xs text-slate-400 hidden sm:block">{video.minutes >= 60 ? `${Math.floor(video.minutes/60)}س` : `${video.minutes}د`}</span>
        )}
        <button
          onClick={(e) => { e.stopPropagation(); onPlay(video) }}
          className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all ${
            isPlaying
              ? 'bg-primary-500 text-white'
              : 'bg-slate-100 dark:bg-slate-700 text-slate-400 hover:bg-primary-100 hover:text-primary-600 dark:hover:bg-primary-900/30 opacity-0 group-hover:opacity-100'
          }`}>
          {isPlaying ? <Pause size={12} /> : <Play size={12} />}
        </button>
      </div>
    </div>
  )
}

// ─── Course Card ──────────────────────────────────────────────────────────────
function CourseCard({ course, onToggleVideo, activeVideo, onPlay, phaseColor }) {
  const [open, setOpen] = useState(true)
  const done  = course.videos.filter(v => v.done).length
  const total = course.videos.length
  const pct   = total > 0 ? Math.round(done / total * 100) : 0

  return (
    <div className="border border-slate-100 dark:border-slate-700/60 rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-3 p-3.5 bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-700/50 transition-colors text-left">
        <Video size={15} className="text-slate-400 flex-shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate">{course.title}</p>
          <p className="text-xs text-slate-400 mt-0.5 truncate">{course.folder}</p>
        </div>
        <div className="flex items-center gap-3 flex-shrink-0">
          <div className="flex items-center gap-1.5">
            <div className="w-16 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
              <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, background: phaseColor }} />
            </div>
            <span className="text-xs text-slate-400">{done}/{total}</span>
          </div>
          {open ? <ChevronUp size={14} className="text-slate-400" /> : <ChevronDown size={14} className="text-slate-400" />}
        </div>
      </button>

      {open && (
        <div className="p-2 space-y-0.5 bg-white dark:bg-slate-800">
          {course.videos.map(video => (
            <VideoItem
              key={video.id}
              video={video}
              onToggle={onToggleVideo}
              onPlay={onPlay}
              isPlaying={activeVideo?.id === video.id}
            />
          ))}
        </div>
      )}
    </div>
  )
}

// ─── Phase Card ───────────────────────────────────────────────────────────────
function PhaseCard({ phase, onToggleVideo, activeVideo, onPlay }) {
  const [open, setOpen] = useState(false)
  const allVideos = phase.courses.flatMap(c => c.videos)
  const done      = allVideos.filter(v => v.done).length
  const total     = allVideos.length
  const pct       = total > 0 ? Math.round(done / total * 100) : 0

  return (
    <div className="card overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-4 p-5 hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors text-left">
        <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0"
          style={{ background: phase.color + '20' }}>
          {phase.icon}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-bold text-slate-900 dark:text-white">{phase.title}</h3>
            <span className="badge badge-gray text-xs">{phase.duration}</span>
          </div>
          <div className="flex items-center gap-3 mt-2">
            <div className="flex-1 max-w-40 h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
              <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, background: phase.color }} />
            </div>
            <span className="text-xs text-slate-400">{done}/{total} فيديو</span>
            <span className="text-sm font-bold" style={{ color: phase.color }}>{pct}%</span>
          </div>
        </div>
        <div className="flex-shrink-0 text-slate-400">
          {open ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
        </div>
      </button>

      {open && (
        <div className="px-5 pb-5 space-y-3 border-t border-slate-100 dark:border-slate-700 pt-4 animate-fade-in">
          {phase.courses.map(course => (
            <CourseCard
              key={course.id}
              course={course}
              onToggleVideo={onToggleVideo}
              activeVideo={activeVideo}
              onPlay={onPlay}
              phaseColor={phase.color}
            />
          ))}
        </div>
      )}
    </div>
  )
}

// ─── Main StudyPlanPage ───────────────────────────────────────────────────────
export default function StudyPlanPage() {
  const STORAGE_KEY = 'study_plan_v2'

  const [plan, setPlan]               = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      return saved ? JSON.parse(saved) : DEFAULT_PLAN
    } catch { return DEFAULT_PLAN }
  })
  const [showImport, setShowImport]   = useState(false)
  const [activeVideo, setActiveVideo] = useState(null)
  const [showPomodoro, setShowPomodoro] = useState(false)
  const [pomodoroSessions, setPomodoroSessions] = useState(0)

  // Save to localStorage whenever plan changes
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(plan))
  }, [plan])

  function toggleVideo(videoId) {
    setPlan(prev => ({
      ...prev,
      phases: prev.phases.map(phase => ({
        ...phase,
        courses: phase.courses.map(course => ({
          ...course,
          videos: course.videos.map(v => v.id === videoId ? { ...v, done: !v.done } : v)
        }))
      }))
    }))
  }

  function handlePlay(video) {
    if (activeVideo?.id === video.id) {
      setActiveVideo(null)
      setShowPomodoro(false)
    } else {
      setActiveVideo(video)
      setShowPomodoro(true)
    }
  }

  function handleImport(newPlan) {
    // Ensure all videos have required fields
    const normalized = {
      ...newPlan,
      phases: (newPlan.phases || []).map((p, pi) => ({
        id: p.id || `phase_${pi + 1}`,
        title: p.title || `مرحلة ${pi + 1}`,
        icon: p.icon || '📁',
        color: p.color || '#6366f1',
        duration: p.duration || '4 أسابيع',
        order: p.order || pi + 1,
        courses: (p.courses || []).map((c, ci) => ({
          id: c.id || `c${pi}_${ci}`,
          title: c.title || `كورس ${ci + 1}`,
          folder: c.folder || '',
          videos: (c.videos || []).map((v, vi) => ({
            id: v.id || `v_${pi}_${ci}_${vi}`,
            title: typeof v === 'string' ? v : (v.title || `فيديو ${vi + 1}`),
            done: v.done || false,
            minutes: v.minutes || 45
          }))
        }))
      }))
    }
    setPlan(normalized)
  }

  function resetProgress() {
    if (!confirm('إعادة ضبط كل التقدم؟')) return
    setPlan(prev => ({
      ...prev,
      phases: prev.phases.map(p => ({
        ...p,
        courses: p.courses.map(c => ({
          ...c,
          videos: c.videos.map(v => ({ ...v, done: false }))
        }))
      }))
    }))
  }

  // Global stats
  const allVideos   = plan.phases.flatMap(p => p.courses.flatMap(c => c.videos))
  const doneVideos  = allVideos.filter(v => v.done).length
  const totalVideos = allVideos.length
  const totalPct    = totalVideos > 0 ? Math.round(doneVideos / totalVideos * 100) : 0
  const totalMinutes = allVideos.reduce((s, v) => s + (v.minutes || 0), 0)
  const doneMinutes  = allVideos.filter(v => v.done).reduce((s, v) => s + (v.minutes || 0), 0)

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="section-title">{plan.title}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{plan.description}</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button className="btn-secondary text-sm gap-1.5" onClick={() => setShowImport(true)}>
            <Upload size={15} /> استيراد خطة
          </button>
          <button className="btn-secondary text-sm gap-1.5 text-red-500 hover:bg-red-50" onClick={resetProgress}>
            <RotateCcw size={15} /> إعادة ضبط
          </button>
        </div>
      </div>

      {/* Global stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: Video,   label: 'فيديوهات مكتملة', value: `${doneVideos}/${totalVideos}`, color: 'primary' },
          { icon: Award,   label: 'نسبة الإنجاز',     value: `${totalPct}%`,                color: 'emerald' },
          { icon: Clock,   label: 'ساعات منجزة',       value: `${Math.round(doneMinutes/60)}س`, color: 'amber' },
          { icon: Flame,   label: 'جلسات بومودورو',    value: pomodoroSessions,               color: 'rose' }
        ].map(s => {
          const colors = {
            primary: 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400',
            emerald: 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400',
            amber:   'bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400',
            rose:    'bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400'
          }
          return (
            <div key={s.label} className="stat-card">
              <div className={`w-9 h-9 rounded-xl ${colors[s.color]} flex items-center justify-center mb-2`}>
                <s.icon size={18} />
              </div>
              <p className="stat-value text-xl">{s.value}</p>
              <p className="stat-label text-xs">{s.label}</p>
            </div>
          )
        })}
      </div>

      {/* Overall progress */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-3">
          <span className="font-semibold text-slate-800 dark:text-slate-200">التقدم الكلي</span>
          <span className="text-lg font-bold text-primary-600 dark:text-primary-400">{totalPct}%</span>
        </div>
        <div className="h-3 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-primary-500 to-primary-400 rounded-full transition-all duration-700"
            style={{ width: `${totalPct}%` }} />
        </div>
        <div className="flex justify-between text-xs text-slate-400 mt-2">
          <span>{doneVideos} فيديو مكتمل</span>
          <span>{Math.round(doneMinutes / 60)} / {Math.round(totalMinutes / 60)} ساعة</span>
        </div>
      </div>

      {/* Active video banner */}
      {activeVideo && (
        <div className="card p-4 border-primary-200 dark:border-primary-800/50 bg-primary-50/50 dark:bg-primary-900/10 flex items-center gap-3 animate-slide-up">
          <div className="w-9 h-9 rounded-xl bg-primary-500 flex items-center justify-center flex-shrink-0">
            <Play size={16} className="text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-primary-500 dark:text-primary-400 font-medium">الآن يعمل عداد البومودورو</p>
            <p className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">{activeVideo.title}</p>
          </div>
          <button onClick={() => { setActiveVideo(null); setShowPomodoro(false) }}
            className="btn-ghost p-1.5 text-slate-400">
            <X size={16} />
          </button>
        </div>
      )}

      {/* Phases */}
      <div className="space-y-4">
        {plan.phases.map(phase => (
          <PhaseCard
            key={phase.id}
            phase={phase}
            onToggleVideo={toggleVideo}
            activeVideo={activeVideo}
            onPlay={handlePlay}
          />
        ))}
      </div>

      {/* Import modal */}
      {showImport && <ImportModal onImport={handleImport} onClose={() => setShowImport(false)} />}

      {/* Pomodoro timer (floating) */}
      {showPomodoro && activeVideo && (
        <PomodoroTimer
          video={activeVideo}
          onClose={() => setShowPomodoro(false)}
          onSessionComplete={(n) => setPomodoroSessions(n)}
        />
      )}
    </div>
  )
}
