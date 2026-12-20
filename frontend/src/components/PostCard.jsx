import { Link } from 'react-router-dom'
import { useState } from 'react'
import api from '../api'
import { useAuthStore } from '../store/authStore'
import toast from 'react-hot-toast'
import ParticleEffect from './ParticleEffect'
import LazyImage from './LazyImage'

// 格式化时间为完整日期时间
const formatDateTime = (dateString) => {
  const date = new Date(dateString)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${year}年${month}月${day}日 ${hours}:${minutes}`
}

const CAT_MAP = {
  confess:'💕 表白墙', lost:'🔍 失物招领', buddy:'🤝 找搭子',
  notice:'📢 公告', study:'📚 学习', life:'🌟 校园生活',
  market:'🛒 二手交易', activity:'🎉 校园活动', other:'💬 其他'
}

export default function PostCard({ post: p, onLikeChange }) {
  const { user } = useAuthStore()
  const [liked, setLiked] = useState(p.liked)
  const [likeCount, setLikeCount] = useState(p.likeCount || 0)
  const [saved, setSaved] = useState(p.saved)
  const [particles, setParticles] = useState([])

  const handleLike = async (e) => {
    e.preventDefault(); e.stopPropagation()
    if (!user) return toast.error('请先登录')

    const rect = e.currentTarget.getBoundingClientRect()
    const x = rect.left + rect.width / 2
    const y = rect.top + rect.height / 2

    setParticles([...particles, { id: Date.now(), x, y, color: '#ff6496' }])

    try {
      const res = await api.post(`/posts/${p._id}/like`)
      setLiked(res.liked)
      setLikeCount(res.likeCount)
      onLikeChange?.(p._id, res)
    } catch {}
  }

  const handleSave = async (e) => {
    e.preventDefault(); e.stopPropagation()
    if (!user) return toast.error('请先登录')
    try {
      const res = await api.post(`/posts/${p._id}/save`)
      setSaved(res.saved)
      toast.success(res.saved ? '已收藏' : '已取消收藏')
    } catch {}
  }

  const handleAdminDelete = async (e) => {
    e.preventDefault(); e.stopPropagation()
    if (!confirm('确认删除此帖子？此操作不可恢复')) return
    try {
      await api.delete(`/posts/${p._id}/admin`)
      toast.success('删除成功')
      window.location.reload()
    } catch (err) {
      toast.error(err.message || '删除失败')
    }
  }

  const isAdmin = user && (user.role === 'admin' || user.role === 'sub_admin')

  return (
    <>
      <Link to={`/post/${p._id}`} className="glass glass-hover rounded-2xl p-5 block card-enter group relative overflow-hidden">
        {/* 置顶标签 */}
        {p.pinned && (
          <div className="absolute top-3 right-3 z-10">
            <div className="premium-badge">
              <span className="text-xs font-bold">👑 推荐</span>
            </div>
          </div>
        )}

        {/* header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2.5">
            {p.author?.avatar
              ? <img src={p.author.avatar} className="w-10 h-10 rounded-full object-cover border-2 border-purple-700/40 ring-2 ring-purple-500/20"/>
              : <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-700 to-purple-900 flex items-center justify-center text-sm font-semibold flex-shrink-0 ring-2 ring-purple-500/20">{(p.author?.username||'?')[0]}</div>
            }
            <div>
              <p className="text-sm font-semibold text-purple-100">{p.author?.username || '匿名用户'}</p>
              <p className="text-xs text-purple-400/80">{formatDateTime(p.createdAt)}</p>
            </div>
          </div>
          <span className={`text-xs px-2.5 py-1 rounded-full font-medium cat-${p.category}`}>{CAT_MAP[p.category]}</span>
        </div>

        {/* title & content */}
        <h3 className="font-bold text-white mb-2 line-clamp-2 group-hover:text-purple-200 transition-colors text-base leading-snug">{p.title}</h3>
        <p className="text-sm text-purple-300/90 line-clamp-3 mb-3 leading-relaxed">{p.content}</p>

        {/* images preview */}
        {p.images?.length > 0 && (
          <div className={`grid gap-2 mb-3 ${p.images.length === 1 ? '' : 'grid-cols-3'}`}>
            {p.images.slice(0,3).map((img,i) => (
              <div key={i} className="relative rounded-xl overflow-hidden bg-purple-900/30 ring-1 ring-purple-500/20" style={{paddingBottom:'66%'}}>
                <LazyImage src={img} alt={`图片${i+1}`} className="absolute inset-0 w-full h-full object-cover transition-transform group-hover:scale-105"/>
                {i===2 && p.images.length>3 && (
                  <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center text-white font-bold text-lg">+{p.images.length-3}</div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* tags */}
        {p.tags?.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            {p.tags.map(t => <span key={t} className="tag">#{t}</span>)}
          </div>
        )}

        {/* actions */}
        <div className="flex items-center justify-between text-xs text-purple-400 pt-3 border-t border-purple-900/30">
          <div className="flex items-center gap-5">
            <button onClick={handleLike} className={`flex items-center gap-1.5 hover:text-pink-400 transition-all hover:scale-110 ${liked?'text-pink-400 scale-110':''}`}>
              {liked ? '❤️' : '🤍'} <span className="font-medium">{likeCount}</span>
            </button>
            <span className="flex items-center gap-1.5">💬 <span className="font-medium">{p.commentCount || 0}</span></span>
            <span className="flex items-center gap-1.5">👁 <span className="font-medium">{p.viewCount || 0}</span></span>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={handleSave} className={`hover:text-yellow-400 transition-all hover:scale-110 ${saved?'text-yellow-400 scale-110':''}`}>
              {saved ? '⭐' : '☆'} 收藏
            </button>
            {isAdmin && (
              <button onClick={handleAdminDelete} className="text-red-400 hover:text-red-300 transition-all hover:scale-110" title="管理员删除">
                🗑️ 删除
              </button>
            )}
          </div>
        </div>
      </Link>

      {particles.map(particle => (
        <ParticleEffect
          key={particle.id}
          x={particle.x}
          y={particle.y}
          color={particle.color}
          onComplete={() => setParticles(particles.filter(p => p.id !== particle.id))}
        />
      ))}
    </>
  )
}
