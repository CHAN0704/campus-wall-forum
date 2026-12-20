import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../api'
import toast from 'react-hot-toast'
import { useAuthStore } from '../store/authStore'

const MENU = [
  { key:'dashboard', icon:'📊', label:'数据看板' },
  { key:'pending',   icon:'⏳', label:'待审帖子' },
  { key:'reported',  icon:'🚨', label:'举报处理' },
  { key:'users',     icon:'👥', label:'用户管理' },
  { key:'notice',    icon:'📢', label:'发送公告' },

]

export default function Admin() {
  const [tab, setTab] = useState('dashboard')
  const [sideOpen, setSideOpen] = useState(() => {
    const saved = localStorage.getItem('admin_sidebar_open')
    return saved !== null ? saved === 'true' : true
  })

  const toggleSidebar = () => {
    setSideOpen(prev => {
      const newValue = !prev
      localStorage.setItem('admin_sidebar_open', String(newValue))
      return newValue
    })
  }

  return (
    <div className="flex min-h-screen" style={{background:'#0f051e'}}>
      {/* Sidebar */}
      <aside className={`${sideOpen?'w-56':'w-16'} transition-all bg-black/30 border-r border-purple-900/30 flex flex-col flex-shrink-0`}>
        <div className="flex items-center gap-2 px-4 py-4 border-b border-purple-900/30">
          <span className="text-2xl">⚙️</span>
          {sideOpen && <span className="font-bold text-purple-200 text-sm whitespace-nowrap">管理后台</span>}
        </div>
        <nav className="flex-1 py-4 space-y-1">
          {MENU.map(m => (
            <button key={m.key} onClick={()=>setTab(m.key)}
              className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm transition ${tab===m.key?'bg-purple-700/40 text-white':'text-purple-400 hover:text-white hover:bg-purple-900/30'}`}>
              <span className="text-lg">{m.icon}</span>
              {sideOpen && <span>{m.label}</span>}
            </button>
          ))}
        </nav>
        <div className="p-3 border-t border-purple-900/30">
          <Link to="/" className={`flex items-center gap-3 text-xs text-purple-500 hover:text-purple-300`}>
            <span>←</span>{sideOpen&&'回到前台'}
          </Link>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 overflow-auto">
        <header className="glass border-b border-purple-900/30 px-6 py-3 flex items-center justify-between sticky top-0 z-10">
          <button onClick={toggleSidebar} className="text-purple-400 hover:text-white text-xl">☰</button>
          <h1 className="font-bold text-purple-200 text-sm">石铁职院 · 学院墙管理系统</h1>
          <div className="w-6"/>
        </header>

        <div className="p-6">
          {tab === 'dashboard' && <Dashboard />}
          {tab === 'pending'   && <PendingPosts />}
          {tab === 'reported'  && <ReportedPosts />}
          {tab === 'users'     && <Users />}
          {tab === 'notice'    && <Notice />}
        </div>
      </div>
    </div>
  )
}

/* ——— Dashboard ——— */
function Dashboard() {
  const [data, setData] = useState(null)

  const fetchDashboard = () => {
    api.get('/admin/dashboard').then(r => setData(r.dashboard)).catch(()=>{})
  }

  useEffect(() => {
    fetchDashboard()
    // 每30秒自动刷新数据
    const interval = setInterval(fetchDashboard, 30000)
    return () => clearInterval(interval)
  }, [])

  if (!data) return <Loading />

  const cards = [
    ['📝 总帖子', data.totalPosts, '今日 +'+data.todayPosts],
    ['⏳ 待审核', data.pendingPosts, '需要处理'],
    ['👥 总用户', data.totalUsers, '今日 +'+data.todayUsers],
    ['🚫 封禁用户', data.bannedUsers, ''],
    ['💬 总评论', data.totalComments, ''],
    ['🚨 被举报', data.reportedPosts, '需要审查'],
  ]

  const CAT_ZH = {confess:'表白墙',lost:'失物招领',buddy:'找搭子',notice:'公告',study:'学习',life:'生活',other:'其他'}

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold grad-text">数据看板</h2>
        <button onClick={fetchDashboard} className="text-xs text-purple-400 hover:text-purple-200 transition">
          🔄 刷新数据
        </button>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {cards.map(([label, val, sub]) => (
          <div key={label} className="glass rounded-xl p-4">
            <p className="text-2xl font-black grad-text">{val}</p>
            <p className="text-sm text-purple-300 mt-0.5">{label}</p>
            {sub && <p className="text-xs text-purple-500 mt-1">{sub}</p>}
          </div>
        ))}
      </div>

      <div className="glass rounded-xl p-5">
        <h3 className="font-semibold text-purple-300 mb-4">帖子分类分布</h3>
        <div className="space-y-2">
          {data.categoryStats.map(c => (
            <div key={c._id} className="flex items-center gap-3">
              <span className="text-xs text-purple-400 w-20">{CAT_ZH[c._id]||c._id}</span>
              <div className="flex-1 bg-purple-900/30 rounded-full h-2">
                <div className="h-2 rounded-full bg-gradient-to-r from-purple-600 to-purple-400" style={{width:`${Math.min((c.count/Math.max(data.totalPosts,1))*100,100)}%`}}/>
              </div>
              <span className="text-xs text-purple-400 w-6 text-right">{c.count}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="glass rounded-xl p-5">
        <h3 className="font-semibold text-purple-300 mb-4">最近待审帖</h3>
        <div className="space-y-2">
          {data.recentPosts.map(p => (
            <div key={p._id} className="flex items-center justify-between text-sm">
              <span className="text-purple-200 line-clamp-1 flex-1">{p.title}</span>
              <span className="text-purple-500 text-xs ml-2">{p.author?.username}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ——— Pending Posts ——— */
function PendingPosts() {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [processingIds, setProcessingIds] = useState([])
  const [batchProcessing, setBatchProcessing] = useState(false)

  useEffect(() => {
    api.get('/admin/posts/pending').then(r => setPosts(r.posts)).catch(()=>{}).finally(()=>setLoading(false))
  }, [])

  const review = async (id, action, reason) => {
    if (processingIds.includes(id)) return

    setProcessingIds(prev => [...prev, id])

    try {
      await api.post(`/admin/posts/${id}/review`, { action, reason })
      setPosts(currentPosts => currentPosts.filter(post => post._id !== id))
      toast.success(action === 'approve' ? '已通过' : '已拒绝')
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || '操作失败')
    } finally {
      setProcessingIds(prev => prev.filter(pid => pid !== id))
    }
  }

  const batchApprove = async () => {
    if (!confirm(`确认一键通过所有 ${posts.length} 个待审帖子？`)) return
    setBatchProcessing(true)
    let successCount = 0
    for (const post of posts) {
      try {
        await api.post(`/admin/posts/${post._id}/review`, { action: 'approve' })
        successCount++
      } catch (err) {
        console.error('批量审核失败:', err)
      }
    }
    setPosts([])
    toast.success(`已通过 ${successCount} 个帖子`)
    setBatchProcessing(false)
  }

  const batchReject = async () => {
    const reason = prompt('请输入拒绝原因（可选）')
    if (reason === null) return
    if (!confirm(`确认一键拒绝所有 ${posts.length} 个待审帖子？`)) return
    setBatchProcessing(true)
    let successCount = 0
    for (const post of posts) {
      try {
        await api.post(`/admin/posts/${post._id}/review`, { action: 'reject', reason })
        successCount++
      } catch (err) {
        console.error('批量拒绝失败:', err)
      }
    }
    setPosts([])
    toast.success(`已拒绝 ${successCount} 个帖子`)
    setBatchProcessing(false)
  }

  if (loading) return <Loading />

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold grad-text">待审帖子 ({posts.length})</h2>
        {posts.length > 0 && (
          <div className="flex gap-2">
            <button
              onClick={batchApprove}
              disabled={batchProcessing}
              className="btn-primary text-sm px-4 py-2 disabled:opacity-50 disabled:cursor-not-allowed">
              {batchProcessing ? '处理中...' : '✅ 一键通过全部'}
            </button>
            <button
              onClick={batchReject}
              disabled={batchProcessing}
              className="text-sm px-4 py-2 bg-red-900/30 text-red-400 border border-red-800/40 rounded-lg hover:bg-red-900/50 transition disabled:opacity-50 disabled:cursor-not-allowed">
              {batchProcessing ? '处理中...' : '❌ 一键拒绝全部'}
            </button>
          </div>
        )}
      </div>
      {posts.length === 0 ? <Empty text="暂无待审帖子 ✅" /> : posts.map(p => (
        <div key={p._id} className="glass rounded-xl p-4">
          <div className="flex items-start justify-between gap-3 mb-3">
            <div>
              <h4 className="font-semibold text-white">{p.title}</h4>
              <p className="text-xs text-purple-400 mt-0.5">作者：{p.author?.username} · {p.author?.email}</p>
            </div>
            <span className={`text-xs px-2 py-1 rounded-full cat-${p.category}`}>{p.category}</span>
          </div>
          <p className="text-sm text-purple-300 mb-3 line-clamp-4 whitespace-pre-wrap">{p.content}</p>
          {p.images?.length > 0 && (
            <div className="flex gap-2 mb-3">
              {p.images.map((img,i) => <img key={i} src={img} className="w-16 h-16 rounded-lg object-cover"/>)}
            </div>
          )}
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={()=>review(p._id,'approve')}
              disabled={processingIds.includes(p._id)}
              className="btn-primary text-sm px-4 py-1.5 disabled:opacity-50 disabled:cursor-not-allowed">
              {processingIds.includes(p._id) ? '处理中...' : '✅ 通过'}
            </button>
            <button
              onClick={()=>{const r=prompt('拒绝原因（可选）');if(r!==null)review(p._id,'reject',r)}}
              disabled={processingIds.includes(p._id)}
              className="text-sm px-4 py-1.5 bg-red-900/30 text-red-400 border border-red-800/40 rounded-lg hover:bg-red-900/50 transition disabled:opacity-50 disabled:cursor-not-allowed">
              {processingIds.includes(p._id) ? '处理中...' : '❌ 拒绝'}
            </button>
            <Link to={`/post/${p._id}`} target="_blank" className="btn-outline text-sm px-4 py-1.5 inline-block">🔗 预览</Link>
          </div>
        </div>
      ))}
    </div>
  )
}

/* ——— Reported Posts ——— */
function ReportedPosts() {
  const [posts, setPosts] = useState([])
  useEffect(() => { api.get('/admin/posts/reported').then(r => setPosts(r.posts)).catch(()=>{}) }, [])

  const review = async (id, action) => {
    try {
      if (action === 'approve') {
        await api.post(`/admin/posts/${id}/clear-reports`)
        toast.success('已保留，举报已清除')
      } else {
        await api.post(`/admin/posts/${id}/review`, { action: 'reject', reason: '内容违规' })
        toast.success('已下架')
      }
      setPosts(p => p.filter(x => x._id !== id))
    } catch (err) { toast.error(err.message) }
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold grad-text">举报处理 ({posts.length})</h2>
      {posts.length === 0 ? <Empty text="暂无被举报内容 🎉" /> : posts.map(p => (
        <div key={p._id} className="glass rounded-xl p-4 border border-red-800/20">
          <div className="flex items-start justify-between gap-3 mb-2">
            <h4 className="font-semibold text-white">{p.title}</h4>
            <span className="text-xs bg-red-900/30 text-red-400 px-2 py-0.5 rounded-full">{p.reportCount} 次举报</span>
          </div>
          <p className="text-sm text-purple-300 mb-3 line-clamp-3">{p.content}</p>
          <div className="mb-3 space-y-1">
            {p.reports?.slice(0,3).map((r,i) => (
              <p key={i} className="text-xs text-red-400">• {r.reason}</p>
            ))}
          </div>
          <div className="flex gap-2">
            <button onClick={()=>review(p._id,'approve')} className="text-sm px-4 py-1.5 bg-green-900/30 text-green-400 border border-green-800/40 rounded-lg hover:bg-green-900/50">✅ 保留</button>
            <button onClick={()=>review(p._id,'reject')} className="text-sm px-4 py-1.5 bg-red-900/30 text-red-400 border border-red-800/40 rounded-lg hover:bg-red-900/50">🗑 下架</button>
          </div>
        </div>
      ))}
    </div>
  )
}

/* ——— Users ——— */
function Users() {
  const [users, setUsers] = useState([])
  const [keyword, setKeyword] = useState('')
  const [loading, setLoading] = useState(false)
  const { user: currentUser } = useAuthStore()

  const fetch = async () => {
    setLoading(true)
    api.get('/admin/users', { params:{keyword} }).then(r => setUsers(r.users)).catch(()=>{}).finally(()=>setLoading(false))
  }
  useEffect(() => { fetch() }, [])

  const ban = async (id) => {
    try {
      const r = await api.post(`/admin/users/${id}/ban`)
      setUsers(u => u.map(x => x._id===id ? {...x,status:r.status} : x))
      toast.success(r.message)
    } catch (err) { toast.error(err.message) }
  }

  const toggleAdmin = async (id) => {
    try {
      const r = await api.post(`/admin/users/${id}/toggle-admin`)
      setUsers(u => u.map(x => x._id===id ? {...x,role:r.role} : x))
      toast.success(r.message)
    } catch (err) { toast.error(err.message) }
  }

  const isSuperAdmin = currentUser?.role === 'admin'

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold grad-text">用户管理</h2>
      <div className="flex gap-2">
        <input className="inp flex-1" placeholder="搜索用户名/邮箱…" value={keyword} onChange={e=>setKeyword(e.target.value)} onKeyDown={e=>e.key==='Enter'&&fetch()} />
        <button onClick={fetch} className="btn-primary px-4">搜索</button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-purple-400 text-xs border-b border-purple-900/30">
              <th className="pb-2 pr-4">用户</th>
              <th className="pb-2 pr-4">专业/年级</th>
              <th className="pb-2 pr-4">角色</th>
              <th className="pb-2 pr-4">状态</th>
              <th className="pb-2 pr-4">注册时间</th>
              <th className="pb-2">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-purple-900/20">
            {users.map(u => (
              <tr key={u._id}>
                <td className="py-3 pr-4">
                  <p className="text-purple-200 font-medium">{u.username}</p>
                  <p className="text-purple-500 text-xs">{u.email}</p>
                </td>
                <td className="py-3 pr-4 text-purple-400 text-xs">{u.major||'-'} {u.grade||''}</td>
                <td className="py-3 pr-4">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${u.role==='admin'?'bg-yellow-900/30 text-yellow-400':u.role==='sub_admin'?'bg-blue-900/30 text-blue-400':'bg-purple-900/30 text-purple-400'}`}>
                    {u.role==='admin'?'主管理员':u.role==='sub_admin'?'副管理员':'普通用户'}
                  </span>
                </td>
                <td className="py-3 pr-4">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${u.status==='banned'?'bg-red-900/30 text-red-400':'bg-green-900/30 text-green-400'}`}>{u.status==='banned'?'已封禁':'正常'}</span>
                </td>
                <td className="py-3 pr-4 text-purple-500 text-xs">{new Date(u.createdAt).toLocaleDateString('zh-CN')}</td>
                <td className="py-3">
                  <div className="flex gap-2">
                    {u.role !== 'admin' && (
                      <button onClick={()=>ban(u._id)} className={`text-xs px-3 py-1 rounded-lg transition ${u.status==='banned'?'bg-green-900/30 text-green-400 hover:bg-green-900/50':'bg-red-900/30 text-red-400 hover:bg-red-900/50'}`}>
                        {u.status==='banned'?'解封':'封禁'}
                      </button>
                    )}
                    {isSuperAdmin && u.role !== 'admin' && (
                      <button onClick={()=>toggleAdmin(u._id)} className={`text-xs px-3 py-1 rounded-lg transition ${u.role==='sub_admin'?'bg-orange-900/30 text-orange-400 hover:bg-orange-900/50':'bg-blue-900/30 text-blue-400 hover:bg-blue-900/50'}`}>
                        {u.role==='sub_admin'?'撤销副管理员':'授予副管理员'}
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {loading && <div className="flex justify-center py-6"><div className="spinner"/></div>}
      </div>
    </div>
  )
}

/* ——— Notice ——— */
function Notice() {
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(false)

  const send = async (e) => {
    e.preventDefault()
    if (!content.trim()) return
    if (!confirm('确认向所有用户发送此公告？')) return
    setLoading(true)
    try {
      const r = await api.post('/admin/notify/broadcast', { content })
      toast.success(r.message)
      setContent('')
    } catch (err) { toast.error(err.message) }
    setLoading(false)
  }

  return (
    <div className="max-w-xl">
      <h2 className="text-xl font-bold grad-text mb-4">发送全员公告</h2>
      <div className="glass rounded-xl p-5">
        <form onSubmit={send} className="space-y-4">
          <textarea className="inp min-h-[140px]" value={content} onChange={e=>setContent(e.target.value)}
            placeholder="输入公告内容，将发送给所有用户的消息通知…" maxLength={500} />
          <p className="text-xs text-purple-500 text-right">{content.length}/500</p>
          <button type="submit" disabled={loading||!content.trim()} className="btn-primary w-full py-3">
            {loading ? '发送中…' : '📢 发送全员公告'}
          </button>
        </form>
      </div>
    </div>
  )
}

/* ——— Update (一键更新) ——— */
/* helpers */
const Loading = () => <div className="flex justify-center py-20"><div className="spinner"/></div>
const Empty = ({text}) => <div className="text-center py-14 text-purple-500"><div className="text-4xl mb-3">✅</div><p>{text}</p></div>
