import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import toast from 'react-hot-toast'

const MAJORS = ['铁道工程技术','铁道车辆技术','城市轨道交通运营管理','电气化铁道技术','通信信号','计算机应用技术','会计','市场营销','其他']
const GRADES = ['2021级','2022级','2023级','2024级','2025级']

export default function Register() {
  const [form, setForm] = useState({ username:'', email:'', password:'', major:'', grade:'' })
  const [loading, setLoading] = useState(false)
  const { register } = useAuthStore()
  const navigate = useNavigate()

  const submit = async (e) => {
    e.preventDefault()
    if (form.password.length < 6) return toast.error('密码至少6位')
    setLoading(true)
    try {
      await register(form)
      toast.success('注册成功，欢迎加入学院墙！🎉')
      navigate('/')
    } catch (err) { toast.error(err.message || '注册失败') }
    setLoading(false)
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-8">
      <div className="glass rounded-3xl p-8 w-full max-w-md">
        <div className="text-center mb-7">
          <div className="text-5xl mb-3">🚂</div>
          <h1 className="text-2xl font-black grad-text mb-1">加入学院墙</h1>
          <p className="text-purple-400 text-sm">石铁职院校园社区</p>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="text-sm text-purple-400 block mb-1">用户名</label>
            <input className="inp" placeholder="2-20字符" minLength={2} maxLength={20} value={form.username}
              onChange={e=>setForm({...form,username:e.target.value})} required />
          </div>
          <div>
            <label className="text-sm text-purple-400 block mb-1">邮箱</label>
            <input type="email" className="inp" placeholder="请输入邮箱" value={form.email}
              onChange={e=>setForm({...form,email:e.target.value})} required />
          </div>
          <div>
            <label className="text-sm text-purple-400 block mb-1">密码</label>
            <input type="password" className="inp" placeholder="至少6位" value={form.password}
              onChange={e=>setForm({...form,password:e.target.value})} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm text-purple-400 block mb-1">专业（选填）</label>
              <select className="inp" value={form.major} onChange={e=>setForm({...form,major:e.target.value})}>
                <option value="">请选择</option>
                {MAJORS.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm text-purple-400 block mb-1">年级（选填）</label>
              <select className="inp" value={form.grade} onChange={e=>setForm({...form,grade:e.target.value})}>
                <option value="">请选择</option>
                {GRADES.map(g => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full py-3 mt-1">
            {loading ? '注册中…' : '🚀 立即注册'}
          </button>
        </form>
        <p className="text-center text-sm text-purple-400 mt-5">
          已有账号？<Link to="/login" className="text-purple-300 hover:text-white">去登录</Link>
        </p>
      </div>
    </div>
  )
}
