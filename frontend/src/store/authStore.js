import { create } from 'zustand'
import api from '../api'

export const useAuthStore = create((set, get) => ({
  user: null,
  token: localStorage.getItem('cw_token'),
  loading: true,

  init: async () => {
    const token = localStorage.getItem('cw_token')
    if (!token) return set({ loading: false })
    try {
      const data = await api.get('/auth/me')
      set({ user: data.user, loading: false })
    } catch {
      localStorage.removeItem('cw_token')
      set({ user: null, token: null, loading: false })
    }
  },

  login: async (email, password) => {
    const data = await api.post('/auth/login', { email, password })
    localStorage.setItem('cw_token', data.token)
    set({ user: data.user, token: data.token })
    return data
  },

  register: async (form) => {
    const data = await api.post('/auth/register', form)
    localStorage.setItem('cw_token', data.token)
    set({ user: data.user, token: data.token })
    return data
  },

  logout: () => {
    localStorage.removeItem('cw_token')
    set({ user: null, token: null })
  },

  setUser: (user) => set({ user }),

  updateUser: (updates) => set(s => ({ user: { ...s.user, ...updates } })),
}))
