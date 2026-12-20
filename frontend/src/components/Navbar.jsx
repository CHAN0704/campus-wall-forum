import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import api from '../api'
import toast from 'react-hot-toast'

const CATS = [
  { key:'all',     label:'全部' },
  { key:'confess', label:'💕 表白墙' },
  { key:'lost',    label:'🔍 失物招领' },
  { key:'buddy',   label:'🤝 找搭子' },
  { key:'study',   label:'📚 学习' },
  { key:'life',    label:'🌟 校园生活' },
  { key:'notice',  label:'📢 公告' },
  { key:'other',   label:'💬 其他' },
]

export default function Navbar() {
  const { user, logout, setUser } = useAuthStore()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [showPost, setShowPost] = useState(false)
  const [showContact, setShowContact] = useState(false)

  // 定期刷新用户信息以更新未读消息数
  useEffect(() => {
    if (!user) return
    const refreshUser = async () => {
      try {
        const res = await api.get('/users/me')
        setUser(res.user)
      } catch {}
    }
    refreshUser()
    const interval = setInterval(refreshUser, 30000) // 每30秒刷新一次
    return () => clearInterval(interval)
  }, [user?._id])

  return (
    <>
      <nav className="glass sticky top-0 z-50 border-b border-purple-900/40">
        <div className="max-w-6xl mx-auto px-4 flex items-center justify-between h-14">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 font-bold text-lg grad-text">
            <span className="text-2xl">🎓</span>
            <span className="hidden sm:block">学院墙</span>
          </Link>

          {/* Desktop categories */}
          <div className="hidden md:flex items-center gap-1 flex-1 justify-center px-4 overflow-x-auto">
            {CATS.slice(0,6).map(c => (
              <button key={c.key} onClick={() => navigate(`/?cat=${c.key}`)}
                className="text-xs px-3 py-1.5 rounded-full text-purple-300 hover:bg-purple-900/40 transition whitespace-nowrap">
                {c.label}
              </button>
            ))}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <button onClick={() => setShowContact(true)} className="btn-outline text-sm px-3 py-1.5">
              联系我们
            </button>
            {user ? (
              <>
                <button onClick={() => setShowPost(true)} className="btn-primary text-sm px-3 py-1.5 hidden sm:block">+ 发帖</button>
                <div className="relative">
                  <button
                    onClick={() => setMenuOpen(!menuOpen)}
                    className="flex items-center gap-1.5 relative">
                    {user.avatar
                      ? <img src={user.avatar} className="w-8 h-8 rounded-full object-cover border border-purple-500/40"/>
                      : <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-600 to-purple-900 flex items-center justify-center text-sm">{user.username[0]}</div>
                    }
                    {user.notifications > 0 && (
                      <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center">{user.notifications}</span>
                    )}
                  </button>
                  {menuOpen && (
                    <div className="absolute right-0 top-full mt-2 w-44 rounded-xl shadow-xl py-1 z-50"
                      style={{
                        background: 'rgba(30, 10, 48, 1)',
                        border: '1px solid rgba(233, 79, 201, 0.3)',
                        boxShadow: '0 0 20px rgba(233, 79, 201, 0.2)'
                      }}>
                      <Link to="/profile" onClick={() => setMenuOpen(false)} className="block px-4 py-2 text-sm text-purple-200 hover:bg-purple-900/40">👤 个人中心</Link>
                      {user.role === 'admin' && (
                        <Link to="/admin" onClick={() => setMenuOpen(false)} className="block px-4 py-2 text-sm text-purple-200 hover:bg-purple-900/40">⚙️ 管理后台</Link>
                      )}
                      <button onClick={() => { logout(); setMenuOpen(false); }} className="block w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-purple-900/40">退出登录</button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex gap-2">
                <Link to="/login" className="btn-outline text-sm px-3 py-1.5">登录</Link>
                <Link to="/register" className="btn-primary text-sm px-3 py-1.5">注册</Link>
              </div>
            )}
          </div>
        </div>
      </nav>

      {showPost && <PostModal onClose={() => setShowPost(false)} />}
      {showContact && <ContactModal onClose={() => setShowContact(false)} />}
    </>
  )
}

function ContactModal({ onClose }) {
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"><div className="glass rounded-2xl p-6"><p className="mb-4">本地演示未配置联系方式。</p><button onClick={onClose} className="btn-outline">关闭</button></div></div>
}

function PostModal({ onClose }) {
  const { user } = useAuthStore()
  const [form, setForm] = useState({ title:'', content:'', category:'other', tags:'', anonymous:false })
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState('')
  const navigate = useNavigate()

  const submit = async (e) => {
    e.preventDefault()
    if (!form.title.trim() || !form.content.trim()) return setMsg('请填写标题和内容')

    // 公告板块权限检查
    if (form.category === 'notice' && user?.role !== 'admin') {
      return toast.error('只有管理员可以发布公告')
    }

    setLoading(true)
    try {
      const tags = form.tags.split(/[,，\s]+/).filter(Boolean)
      const response = await api.post('/posts', { ...form, tags })

      toast.success('发布成功,等待审核后展示')
      setForm({ title:'', content:'', category:'other', tags:'', anonymous:false })
      setTimeout(() => { onClose(); navigate('/') }, 1500)
    } catch (err) {
      console.error('发帖失败:', err)
      toast.error(err.response?.data?.message || err.message || '发布失败')
    }
    finally { setLoading(false) }
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={e => e.target===e.currentTarget&&onClose()}>
      <div className="glass rounded-2xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-5">
          <h2 className="text-lg font-bold grad-text">发布新帖子</h2>
          <button onClick={onClose} className="text-purple-400 hover:text-white text-xl">✕</button>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <select value={form.category} onChange={e=>setForm({...form,category:e.target.value})} className="inp">
            {CATS.slice(1).map(c => (
              <option key={c.key} value={c.key} disabled={c.key === 'notice' && user?.role !== 'admin'}>
                {c.label} {c.key === 'notice' && user?.role !== 'admin' ? '(仅管理员)' : ''}
              </option>
            ))}
          </select>
          <input className="inp" placeholder="帖子标题（必填）" value={form.title} maxLength={100} onChange={e=>setForm({...form,title:e.target.value})} />
          <textarea className="inp min-h-[120px]" placeholder="内容（必填）" value={form.content} maxLength={5000} onChange={e=>setForm({...form,content:e.target.value})} />
          <input className="inp" placeholder="标签，用空格分隔（可选）" value={form.tags} onChange={e=>setForm({...form,tags:e.target.value})} />
          <label className="flex items-center gap-2 cursor-pointer text-sm text-purple-300">
            <input type="checkbox" checked={form.anonymous} onChange={e=>setForm({...form,anonymous:e.target.checked})} className="accent-purple-500"/>
            匿名发布
          </label>
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? '发布中...' : '🚀 发布'}
          </button>
        </form>
      </div>
    </div>
  )
}
