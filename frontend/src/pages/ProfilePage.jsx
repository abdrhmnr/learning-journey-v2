import { useState, useEffect } from 'react'
import { useMutation }  from '@tanstack/react-query'
import { User, Lock, Save, LogOut } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { useNavigate }  from 'react-router-dom'
import api   from '@/lib/api'
import toast from 'react-hot-toast'

export default function ProfilePage() {
  const { user, setUser, logout } = useAuthStore()
  const navigate = useNavigate()
  const [profileForm, setProfileForm] = useState({ name: '', avatar: '' })
  const [pwForm, setPwForm]           = useState({ currentPassword: '', newPassword: '', confirm: '' })
  const [tab, setTab]                 = useState('profile')

  useEffect(() => {
    if (user) setProfileForm({ name: user.name || '', avatar: user.avatar || '' })
  }, [user])

  const profileMutation = useMutation({
    mutationFn: () => api.patch('/auth/profile', profileForm),
    onSuccess:  (res) => {
      setUser(res.data.user)
      toast.success('تم تحديث الملف الشخصي ✅')
    }
  })

  const pwMutation = useMutation({
    mutationFn: () => api.patch('/auth/password', { currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword }),
    onSuccess:  () => {
      toast.success('تم تغيير كلمة المرور ✅')
      setPwForm({ currentPassword: '', newPassword: '', confirm: '' })
    }
  })

  function handlePwSubmit(e) {
    e.preventDefault()
    if (pwForm.newPassword !== pwForm.confirm) { toast.error('كلمتا المرور غير متطابقتين'); return }
    if (pwForm.newPassword.length < 6) { toast.error('كلمة المرور يجب أن تكون 6 أحرف على الأقل'); return }
    pwMutation.mutate()
  }

  function handleLogout() {
    logout()
    navigate('/login')
    toast.success('تم تسجيل الخروج')
  }

  return (
    <div className="space-y-6 animate-fade-in max-w-xl">
      <div className="section-header">
        <h1 className="section-title">الملف الشخصي</h1>
      </div>

      {/* Avatar + info */}
      {user && (
        <div className="card p-5 flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-primary-100 dark:bg-primary-900/40 flex items-center justify-center text-2xl font-bold text-primary-600 dark:text-primary-400">
            {user.avatar || user.name?.[0] || '؟'}
          </div>
          <div>
            <p className="text-lg font-bold text-slate-900 dark:text-white">{user.name}</p>
            <p className="text-sm text-slate-500 dark:text-slate-400">{user.email}</p>
            <div className="flex gap-3 mt-1">
              <span className="text-xs text-slate-400">Level {user.level}</span>
              <span className="text-xs text-slate-400">·</span>
              <span className="text-xs text-slate-400">{user.xp} XP</span>
              <span className="text-xs text-slate-400">·</span>
              <span className="text-xs text-slate-400">{user.streak} يوم streak</span>
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
        {[['profile','الملف الشخصي'], ['password','كلمة المرور']].map(([k, l]) => (
          <button key={k} onClick={() => setTab(k)}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
              tab === k ? 'bg-white dark:bg-slate-700 shadow-sm text-slate-900 dark:text-white' : 'text-slate-500'
            }`}>{l}</button>
        ))}
      </div>

      {/* Profile tab */}
      {tab === 'profile' && (
        <div className="card p-6 space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <User size={18} className="text-primary-500" />
            <h2 className="font-semibold text-slate-800 dark:text-slate-200">معلومات الحساب</h2>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">الاسم</label>
            <input className="input" value={profileForm.name}
              onChange={e => setProfileForm({...profileForm, name: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">أيقونة الصورة (رمز أو حرف)</label>
            <input className="input" placeholder="مثال: 🎯 أو ص" value={profileForm.avatar}
              onChange={e => setProfileForm({...profileForm, avatar: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">البريد الإلكتروني</label>
            <input className="input opacity-60 cursor-not-allowed" value={user?.email || ''} disabled />
            <p className="text-xs text-slate-400 mt-1">لا يمكن تغيير البريد الإلكتروني</p>
          </div>
          <button className="btn-primary w-full justify-center gap-2"
            onClick={() => profileMutation.mutate()} disabled={profileMutation.isPending}>
            <Save size={15} /> {profileMutation.isPending ? 'جاري الحفظ...' : 'حفظ التغييرات'}
          </button>
        </div>
      )}

      {/* Password tab */}
      {tab === 'password' && (
        <div className="card p-6 space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <Lock size={18} className="text-primary-500" />
            <h2 className="font-semibold text-slate-800 dark:text-slate-200">تغيير كلمة المرور</h2>
          </div>
          <form onSubmit={handlePwSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">كلمة المرور الحالية</label>
              <input type="password" className="input" value={pwForm.currentPassword}
                onChange={e => setPwForm({...pwForm, currentPassword: e.target.value})} required />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">كلمة المرور الجديدة</label>
              <input type="password" className="input" placeholder="6 أحرف على الأقل" value={pwForm.newPassword}
                onChange={e => setPwForm({...pwForm, newPassword: e.target.value})} required minLength={6} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">تأكيد كلمة المرور</label>
              <input type="password" className="input" value={pwForm.confirm}
                onChange={e => setPwForm({...pwForm, confirm: e.target.value})} required />
            </div>
            <button type="submit" className="btn-primary w-full justify-center" disabled={pwMutation.isPending}>
              {pwMutation.isPending ? 'جاري التغيير...' : 'تغيير كلمة المرور'}
            </button>
          </form>
        </div>
      )}

      {/* Danger zone */}
      <div className="card p-5 border-red-200 dark:border-red-800/50">
        <h3 className="font-semibold text-slate-800 dark:text-slate-200 mb-3">منطقة الخطر</h3>
        <button className="btn-danger w-full justify-center gap-2" onClick={handleLogout}>
          <LogOut size={15} /> تسجيل الخروج من جميع الأجهزة
        </button>
      </div>
    </div>
  )
}
