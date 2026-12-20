import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import api from '../api'
import toast from 'react-hot-toast'

const TABS = ['我的帖子', '发布新帖', '收藏', '消息', '数据统计', '个人资料']
const STATUS_MAP = { pending:'⏳ 审核中', approved:'✅ 已通过', rejected:'❌ 已拒绝' }
const CATS = [
  { key:'confess', label:'💕 表白墙' },
  { key:'lost',    label:'🔍 失物招领' },
  { key:'buddy',   label:'🤝 找搭子' },
  { key:'study',   label:'📚 学习' },
  { key:'life',    label:'🌟 生活' },
  { key:'market',  label:'🛒 二手交易' },
  { key:'activity',label:'🎉 校园活动' },
  { key:'notice',  label:'📢 公告' },
  { key:'other',   label:'💬 其他' },
]

export default function Profile() {
  const { user, updateUser } = useAuthStore()
  const [tab, setTab] = useState(0)
  const [posts, setPosts] = useState([])
  const [saved, setSaved] = useState([])
  const [notifs, setNotifs] = useState([])
  const [stats, setStats] = useState(null)
  const [profile, setProfile] = useState({ bio:'', major:'', grade:'', wechat:'' })
  const [avatarFile, setAvatarFile] = useState(null)
  const [avatarPreview, setAvatarPreview] = useState(null)
  const [loading, setLoading] = useState(false)

  // 发帖表单
  const [postForm, setPostForm] = useState({ title:'', content:'', category:'confess', tags:'', anonymous:false })
  const [postImages, setPostImages] = useState([])
  const [postLoading, setPostLoading] = useState(false)

  useState(() => {
    if (user) setProfile({ bio: user.bio||'', major: user.major||'', grade: user.grade||'', wechat: user.wechat||'' })
  }, [user])

  useState(() => {
    if (tab === 0) api.get('/users/me/posts').then(r => setPosts(r.posts)).catch(()=>{})
    if (tab === 2) api.get('/users/me/saved').then(r => setSaved(r.posts)).catch(()=>{})
    if (tab === 3) api.get('/users/me/notifications').then(r => { setNotifs(r.notifications); updateUser({ notifications: 0 }) }).catch(()=>{})
    if (tab === 4) api.get('/users/me/stats').then(r => setStats(r.stats)).catch(()=>{})
  }, [tab])

  const saveProfile = async (e) => {
    e.preventDefault(); setLoading(true)
    try {
      const formData = new FormData()
      formData.append('bio', profile.bio)
      formData.append('major', profile.major)
      formData.append('grade', profile.grade)
      formData.append('wechat', profile.wechat)
      if (avatarFile) formData.append('avatar', avatarFile)
      const r = await api.put('/users/me', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
      updateUser(r.user)
      setAvatarFile(null)
      setAvatarPreview(null)
      toast.success('资料已更新')
    } catch (err) { toast.error(err.message || '更新失败') }
    setLoading(false)
  }

  const deletePost = async (id) => {
    if (!confirm('确认删除？')) return
    try { await api.delete(`/posts/${id}`); setPosts(p => p.filter(x => x._id !== id)); toast.success('已删除') } catch {}
  }

  const createPost = async (e) => {
    e.preventDefault()
    if (!postForm.title.trim() || !postForm.content.trim()) {
      return toast.error('标题和内容不能为空')
    }
    if (postForm.category === 'notice' && user?.role !== 'admin') {
      return toast.error('只有管理员可以发布公告')
    }
    setPostLoading(true)
    try {
      const formData = new FormData()
      formData.append('title', postForm.title)
      formData.append('content', postForm.content)
      formData.append('category', postForm.category)
      formData.append('tags', JSON.stringify(postForm.tags.split(/[,，\s]+/).filter(Boolean)))
      formData.append('anonymous', postForm.anonymous)

      postImages.forEach(file => formData.append('images', file))

      await api.post('/posts', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
      toast.success('发布成功，等待审核')
      setPostForm({ title:'', content:'', category:'confess', tags:'', anonymous:false })
      setPostImages([])
      setTab(0)
    } catch (err) {
      toast.error(err.message || '发布失败')
    }
    setPostLoading(false)
  }

  const NOTIF_ICONS = { like:'❤️', comment:'💬', reply:'↩️', system:'📢', approved:'✅', rejected:'❌' }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* User card */}
      <div className="glass rounded-2xl p-6 mb-6 flex items-center gap-5">
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-600 to-purple-900 flex items-center justify-center text-2xl flex-shrink-0">
          {user?.avatar ? <img src={user.avatar} className="w-full h-full rounded-full object-cover"/> : user?.username[0]}
        </div>
        <div className="flex-1">
          <h2 className="text-xl font-bold text-white">{user?.username}</h2>
          <p className="text-purple-400 text-sm">{user?.major} {user?.grade}</p>
          <p className="text-purple-300 text-sm mt-1">{user?.bio || '这个人很神秘，什么都没写…'}</p>
        </div>
        {user?.role === 'admin' && (
          <Link to="/admin" className="btn-primary text-sm px-4 py-2">⚙️ 后台</Link>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 overflow-x-auto">
        {TABS.map((t,i) => (
          <button key={i} onClick={()=>setTab(i)}
            className={`whitespace-nowrap px-4 py-2 rounded-full text-sm transition ${tab===i?'bg-gradient-to-r from-purple-600 to-purple-800 text-white':'text-purple-300 hover:bg-purple-900/40'}`}>
            {t}
          </button>
        ))}
      </div>

      {/* 我的帖子 */}
      {tab === 0 && (
        <div className="space-y-3">
          {posts.length === 0 ? <Empty text="还没有发布任何帖子" /> : posts.map(p => (
            <div key={p._id} className="glass rounded-xl p-4 flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${p.status==='approved'?'bg-green-900/30 text-green-400':p.status==='pending'?'bg-yellow-900/30 text-yellow-400':'bg-red-900/30 text-red-400'}`}>
                    {STATUS_MAP[p.status]}
                  </span>
                </div>
                <Link to={`/post/${p._id}`} className="font-medium text-purple-200 hover:text-white line-clamp-1">{p.title}</Link>
                {p.rejectReason && <p className="text-xs text-red-400 mt-1">拒绝原因：{p.rejectReason}</p>}
                <p className="text-xs text-purple-500 mt-1">❤️ {p.likeCount||0}  💬 {p.commentCount||0}  👁 {p.viewCount||0}</p>
              </div>
              <button onClick={()=>deletePost(p._id)} className="text-xs text-red-400 hover:text-red-300 flex-shrink-0">删除</button>
            </div>
          ))}
        </div>
      )}

      {/* 发布新帖 */}
      {tab === 1 && (
        <form onSubmit={createPost} className="glass rounded-2xl p-6 space-y-4">
          <h3 className="font-semibold text-purple-200 mb-2">发布新帖</h3>

          <div>
            <label className="text-sm text-purple-400 block mb-1">标题</label>
            <input
              className="inp"
              value={postForm.title}
              onChange={e=>setPostForm({...postForm,title:e.target.value})}
              placeholder="给你的帖子起个标题…"
              maxLength={100}
            />
          </div>

          <div>
            <label className="text-sm text-purple-400 block mb-1">内容</label>
            <textarea
              className="inp min-h-[120px]"
              value={postForm.content}
              onChange={e=>setPostForm({...postForm,content:e.target.value})}
              placeholder="说说你想分享的内容…"
              maxLength={2000}
            />
          </div>

          <div>
            <label className="text-sm text-purple-400 block mb-1">分类</label>
            <select
              className="inp"
              value={postForm.category}
              onChange={e=>setPostForm({...postForm,category:e.target.value})}>
              {CATS.map(c => (
                <option key={c.key} value={c.key} disabled={c.key === 'notice' && user?.role !== 'admin'}>
                  {c.label} {c.key === 'notice' && user?.role !== 'admin' ? '(仅管理员)' : ''}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-sm text-purple-400 block mb-1">标签（选填，用逗号分隔）</label>
            <input
              className="inp"
              value={postForm.tags}
              onChange={e=>setPostForm({...postForm,tags:e.target.value})}
              placeholder="例如：寻物启事,急"
            />
          </div>

          <div>
            <label className="text-sm text-purple-400 block mb-1">图片（最多9张）</label>
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={e => setPostImages(Array.from(e.target.files).slice(0, 9))}
              className="text-sm text-purple-300 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-purple-700 file:text-white hover:file:bg-purple-600"
            />
            {postImages.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {postImages.map((file, i) => (
                  <div key={i} className="relative w-20 h-20 rounded-lg overflow-hidden">
                    <img src={URL.createObjectURL(file)} className="w-full h-full object-cover" alt={`预览${i+1}`} />
                    <button
                      type="button"
                      onClick={() => setPostImages(postImages.filter((_, idx) => idx !== i))}
                      className="absolute top-0 right-0 bg-red-500 text-white text-xs w-5 h-5 rounded-bl flex items-center justify-center hover:bg-red-600">
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="anonymous"
              checked={postForm.anonymous}
              onChange={e=>setPostForm({...postForm,anonymous:e.target.checked})}
              className="w-4 h-4"
            />
            <label htmlFor="anonymous" className="text-sm text-purple-300">匿名发布</label>
          </div>

          <button type="submit" disabled={postLoading} className="btn-primary w-full py-3">
            {postLoading ? '发布中…' : '📝 发布帖子'}
          </button>
        </form>
      )}

      {/* 收藏 */}
      {tab === 2 && (
        <div className="space-y-3">
          {saved.length === 0 ? <Empty text="还没有收藏任何帖子" /> : saved.map(p => (
            <Link key={p._id} to={`/post/${p._id}`} className="glass rounded-xl p-4 block hover:bg-purple-900/30 transition">
              <h4 className="text-purple-200 font-medium line-clamp-1">{p.title}</h4>
              <p className="text-purple-400 text-xs mt-1 line-clamp-2">{p.content}</p>
            </Link>
          ))}
        </div>
      )}

      {/* 消息 */}
      {tab === 3 && (
        <div className="space-y-3">
          {notifs.length === 0 ? <Empty text="暂无消息通知" /> : notifs.map(n => (
            <div key={n._id} className={`glass rounded-xl p-4 flex items-start gap-3 ${!n.read?'border-l-2 border-purple-500':''}`}>
              <span className="text-2xl">{NOTIF_ICONS[n.type]||'📩'}</span>
              <div>
                <p className="text-sm text-purple-200">
                  {n.sender && <strong className="text-white">{n.sender.username} </strong>}
                  {n.type==='like'&&'赞了你的帖子'}
                  {n.type==='comment'&&'评论了你的帖子'}
                  {n.type==='reply'&&'回复了你'}
                  {n.type==='system'&&'系统消息'}
                  {n.type==='approved'&&'你的帖子已通过审核'}
                  {n.type==='rejected'&&'你的帖子未通过审核'}
                </p>
                {n.post && <Link to={`/post/${n.post._id}`} className="text-xs text-purple-400 hover:text-purple-300">《{n.post.title}》</Link>}
                {n.content && <p className="text-xs text-purple-400 mt-0.5">{n.content}</p>}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 数据统计 */}
      {tab === 4 && stats && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {[
            ['📝 帖子总数', stats.postCount],
            ['✅ 已通过', stats.approvedCount],
            ['⏳ 审核中', stats.pendingCount],
            ['👁 总浏览', stats.totalViews],
            ['❤️ 总点赞', stats.totalLikes],
            ['💬 总评论', stats.totalComments],
          ].map(([label, val]) => (
            <div key={label} className="glass rounded-xl p-4 text-center">
              <p className="text-2xl font-black grad-text">{val}</p>
              <p className="text-xs text-purple-400 mt-1">{label}</p>
            </div>
          ))}
        </div>
      )}

      {/* 个人资料 */}
      {tab === 5 && (
        <form onSubmit={saveProfile} className="glass rounded-2xl p-6 space-y-4">
          <h3 className="font-semibold text-purple-200 mb-2">修改个人资料</h3>

          {/* 头像上传 */}
          <div className="flex flex-col items-center gap-3">
            <label className="text-sm text-purple-400">头像</label>
            <div className="relative group cursor-pointer" onClick={() => document.getElementById('avatar-input').click()}>
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-purple-600 to-purple-900 flex items-center justify-center text-3xl overflow-hidden ring-2 ring-purple-500/30">
                {avatarPreview ? (
                  <img src={avatarPreview} className="w-full h-full object-cover" alt="预览" />
                ) : user?.avatar ? (
                  <img src={user.avatar} className="w-full h-full object-cover" alt="头像" />
                ) : (
                  <span className="text-white">{user?.username?.[0]}</span>
                )}
              </div>
              <div className="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                <span className="text-white text-xs">更换头像</span>
              </div>
            </div>
            <input
              id="avatar-input"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={e => {
                const file = e.target.files[0]
                if (!file) return
                if (file.size > 10 * 1024 * 1024) return toast.error('图片不能超过10MB')
                setAvatarFile(file)
                setAvatarPreview(URL.createObjectURL(file))
              }}
            />
            <p className="text-xs text-purple-500">点击头像更换，支持 JPG/PNG，最大 10MB</p>
          </div>

          <div><label className="text-sm text-purple-400 block mb-1">个人简介</label>
            <textarea className="inp min-h-[80px]" value={profile.bio} maxLength={200} onChange={e=>setProfile({...profile,bio:e.target.value})} placeholder="介绍一下自己…"/></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-sm text-purple-400 block mb-1">专业</label>
              <input className="inp" value={profile.major} onChange={e=>setProfile({...profile,major:e.target.value})} /></div>
            <div><label className="text-sm text-purple-400 block mb-1">年级</label>
              <input className="inp" value={profile.grade} onChange={e=>setProfile({...profile,grade:e.target.value})} /></div>
          </div>
          <div><label className="text-sm text-purple-400 block mb-1">微信号（选填）</label>
            <input className="inp" value={profile.wechat} onChange={e=>setProfile({...profile,wechat:e.target.value})} placeholder="方便同学联系你"/></div>
          <button type="submit" disabled={loading} className="btn-primary w-full py-3">
            {loading ? '保存中…' : '💾 保存资料'}
          </button>
        </form>
      )}
    </div>
  )
}

function Empty({ text }) {
  return (
    <div className="text-center py-14 text-purple-500">
      <div className="text-4xl mb-3">📭</div>
      <p>{text}</p>
    </div>
  )
}
