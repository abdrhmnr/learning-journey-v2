import { useState }    from 'react'
import { Link }         from 'react-router-dom'
import { BookOpen }     from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import toast            from 'react-hot-toast'

export default function RegisterPage() {
  const [form, setForm]    = useState({ name: '', email: '', password: '' })
  const { register, loading } = useAuthStore()

  async function handleSubmit(e) {
    e.preventDefault()
    if (form.password.length < 6) {
      toast.error('كلمة المرور يجب أن تكون 6 أحرف على الأقل')
      return
    }
    const res = await register(form.name, form.email, form.password)
    if (!res.ok) toast.error(res.error || 'فشل إنشاء الحساب')
    else toast.success('مرحباً بك! تم إنشاء حسابك 🎉')
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 p-4">
      <div className="w-full max-w-md">

        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <BookOpen className="text-white" size={30} />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">ابدأ رحلتك</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">أنشئ حسابك المجاني الآن</p>
        </div>

        <div className="card p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">الاسم</label>
              <input
                className="input" placeholder="اسمك الكريم"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                required minLength={2}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">البريد الإلكتروني</label>
              <input
                type="email" className="input" placeholder="you@example.com"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">كلمة المرور</label>
              <input
                type="password" className="input" placeholder="6 أحرف على الأقل"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                required minLength={6}
              />
            </div>
            <button type="submit" className="btn-primary w-full justify-center py-2.5" disabled={loading}>
              {loading ? 'جاري الإنشاء...' : 'إنشاء الحساب'}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 dark:text-slate-400 mt-4">
            لديك حساب؟{' '}
            <Link to="/login" className="text-primary-600 dark:text-primary-400 font-medium hover:underline">
              تسجيل الدخول
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
