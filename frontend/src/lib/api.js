import axios from 'axios'
import toast from 'react-hot-toast'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' }
})

// ── Request: attach token ─────────────────────────────────
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// ── Response: handle errors ───────────────────────────────
api.interceptors.response.use(
  res => res,
  err => {
    const msg    = err.response?.data?.error || 'حدث خطأ غير متوقع'
    const status = err.response?.status

    if (status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login'
      return Promise.reject(err)
    }

    if (status !== 404) toast.error(msg)
    return Promise.reject(err)
  }
)

export default api
