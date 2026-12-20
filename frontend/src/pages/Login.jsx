import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import toast from 'react-hot-toast'

const REMEMBER_KEY = 'cw_remember'

export default function Login() {
  const [form, setForm] = useState({ email:'', password:'' })
  const [rememberMe, setRememberMe] = useState(false)
  const [loading, setLoading] = useState(false)
  const { login } = useAuthStore()
  const navigate = useNavigate()

  useEffect(() => {
    try {
      const saved = localStorage.getItem(REMEMBER_KEY)
      if (saved) {
        const { email, password } = JSON.parse(atob(saved))
        setForm({ email, password })
        setRememberMe(true)
      }
    } catch {}
  }, [])

  const submit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await login(form.email, form.password)
      if (rememberMe) {
        localStorage.setItem(REMEMBER_KEY, btoa(JSON.stringify({ email: form.email, password: form.password })))
      } else {
        localStorage.removeItem(REMEMBER_KEY)
      }
      toast.success('登录成功 🎉')
      navigate('/')
    } catch (err) { toast.error(err.message || '登录失败') }
    setLoading(false)
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="glass rounded-3xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">🎓</div>
          <h1 className="text-2xl font-black grad-text mb-1">学院墙</h1>
          <p className="text-purple-400 text-sm">登录你的账号</p>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="text-sm text-purple-400 block mb-1">邮箱</label>
            <input type="email" className="inp" placeholder="请输入邮箱"
              value={form.email} onChange={e=>setForm({...form,email:e.target.value})} required />
          </div>
          <div>
            <label className="text-sm text-purple-400 block mb-1">密码</label>
            <input type="password" className="inp" placeholder="请输入密码"
              value={form.password} onChange={e=>setForm({...form,password:e.target.value})} required />
          </div>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="rememberMe"
              checked={rememberMe}
              onChange={e => setRememberMe(e.target.checked)}
              className="w-4 h-4 rounded border-purple-500 accent-purple-600"
            />
            <label htmlFor="rememberMe" className="text-sm text-purple-300 cursor-pointer select-none">记住密码</label>
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full mt-2 py-3">
            {loading ? '登录中…' : '登录'}
          </button>
        </form>
        <p className="text-center text-sm text-purple-400 mt-5">
          还没有账号？<Link to="/register" className="text-purple-300 hover:text-white">立即注册</Link>
        </p>
      </div>
    </div>
  )
}
