import { create } from 'zustand'
import api         from '@/lib/api'

export const useAuthStore = create((set, get) => ({
  user:    null,
  token:   localStorage.getItem('token') || null,
  loading: false,

  // ── Login ─────────────────────────────────────
  login: async (email, password) => {
    set({ loading: true })
    try {
      const { data } = await api.post('/auth/login', { email, password })
      localStorage.setItem('token', data.token)
      set({ user: data.user, token: data.token })
      return { ok: true }
    } catch (err) {
      return { ok: false, error: err.response?.data?.error }
    } finally {
      set({ loading: false })
    }
  },

  // ── Register ──────────────────────────────────
  register: async (name, email, password) => {
    set({ loading: true })
    try {
      const { data } = await api.post('/auth/register', { name, email, password })
      localStorage.setItem('token', data.token)
      set({ user: data.user, token: data.token })
      return { ok: true }
    } catch (err) {
      return { ok: false, error: err.response?.data?.error }
    } finally {
      set({ loading: false })
    }
  },

  // ── Load current user ─────────────────────────
  loadUser: async () => {
    const token = get().token
    if (!token) return
    try {
      const { data } = await api.get('/auth/me')
      set({ user: data.user })
    } catch {
      localStorage.removeItem('token')
      set({ user: null, token: null })
    }
  },

  // ── Update local user (after XP gain etc.) ────
  setUser: (user) => set({ user }),

  // ── Logout ────────────────────────────────────
  logout: () => {
    localStorage.removeItem('token')
    set({ user: null, token: null })
  }
}))
