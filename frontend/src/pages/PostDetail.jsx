import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { format } from 'timeago.js'
import { register } from 'timeago.js'
import api from '../api'
import { useAuthStore } from '../store/authStore'
import toast from 'react-hot-toast'
import ImageViewer from '../components/ImageViewer'

register('zh_CN', (n, i) => [['刚刚','片刻后'],['%s秒前','%s秒后'],['1分钟前','1分钟后'],['%s分钟前','%s分钟后'],['1小时前','1小时后'],['%s小时前','%s小时后'],['1天前','1天后'],['%s天前','%s天后'],['1周前','1周后'],['%s周前','%s周后'],['1个月前','1个月后'],['%s个月前','%s个月后'],['1年前','1年后'],['%s年前','%s年后']][i])

export default function PostDetail() {
  const { id } = useParams()
  const { user } = useAuthStore()
  const [post, setPost] = useState(null)
  const [comments, setComments] = useState([])
  const [loading, setLoading] = useState(true)
  const [liked, setLiked] = useState(false)
  const [likeCount, setLikeCount] = useState(0)
  const [saved, setSaved] = useState(false)
  const [commentText, setCommentText] = useState('')
  const [replyTo, setReplyTo] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [imgView, setImgView] = useState(null)

useEffect(() => {
  api.get(`/posts/${id}`)
    .then(pd => {
      setPost(pd.post);
      setLiked(pd.post.liked);
      setLikeCount(pd.post.likeCount);
      setSaved(pd.post.saved);
    })
    .catch(() => toast.error('加载失败'))
    .finally(() => setLoading(false));

  api.get(`/posts/${id}/comments`)
    .then(cd => setComments(cd.comments))
    .catch(() => {});
}, [id]);

  const handleLike = async () => {
    if (!user) return toast.error('请先登录')
    try { const r = await api.post(`/posts/${id}/like`); setLiked(r.liked); setLikeCount(r.likeCount) } catch {}
  }
  const handleSave = async () => {
    if (!user) return toast.error('请先登录')
    try { const r = await api.post(`/posts/${id}/save`); setSaved(r.saved); toast.success(r.saved?'已收藏':'已取消收藏') } catch {}
  }
  const handleReport = async () => {
    if (!user) return toast.error('请先登录')
    if (!confirm('确认举报此帖子？')) return
    try { await api.post(`/posts/${id}/report`, { reason:'内容违规' }); toast.success('举报已提交') } catch {}
  }

  const submitComment = async (e) => {
    e.preventDefault()
    if (!user) return toast.error('请先登录')
    if (!commentText.trim()) return
    setSubmitting(true)
    try {
      const body = { content: commentText }
      if (replyTo) { body.parentId = replyTo.parentId; body.replyToId = replyTo.userId }
      const r = await api.post(`/posts/${id}/comments`, body)
      setComments(prev => replyTo
        ? prev.map(c => c._id === replyTo.parentId ? { ...c, replies: [...(c.replies||[]), r.comment] } : c)
        : [r.comment, ...prev])
      // 重新获取帖子信息以更新评论计数
      const pd = await api.get(`/posts/${id}`)
      setPost(pd.post)
      setCommentText(''); setReplyTo(null)
      toast.success('评论成功')
    } catch (err) { toast.error(err.message||'评论失败') }
    setSubmitting(false)
  }

  if (loading) return <div className="flex justify-center items-center min-h-[60vh]"><div className="spinner"/></div>
  if (!post) return <div className="text-center py-20 text-purple-400">帖子不存在</div>

  const CAT_MAP = {confess:'💕 表白墙',lost:'🔍 失物招领',buddy:'🤝 找搭子',notice:'📢 公告',study:'📚 学习',life:'🌟 生活',other:'💬 其他'}

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="glass rounded-2xl p-6 mb-6">
        {/* author */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            {post.author?.avatar
              ? <img src={post.author.avatar} className="w-11 h-11 rounded-full object-cover border border-purple-700/40"/>
              : <div className="w-11 h-11 rounded-full bg-gradient-to-br from-purple-700 to-purple-900 flex items-center justify-center text-base">{(post.author?.username||'?')[0]}</div>
            }
            <div>
              <p className="font-semibold text-purple-100">{post.author?.username||'匿名用户'}</p>
              <p className="text-xs text-purple-400">{post.author?.major} {post.author?.grade} · {format(post.createdAt,'zh_CN')}</p>
            </div>
          </div>
          <span className={`text-xs px-2 py-1 rounded-full cat-${post.category}`}>{CAT_MAP[post.category]}</span>
        </div>

        {post.pinned && <div className="text-xs text-yellow-400 mb-2">📌 置顶帖</div>}
        <h1 className="text-2xl font-bold text-white mb-4">{post.title}</h1>
        <p className="text-purple-200 leading-relaxed whitespace-pre-wrap mb-4">{post.content}</p>

        {/* images */}
        {post.images?.length > 0 && (
          <div className={`grid gap-2 mb-4 ${post.images.length===1?'grid-cols-1':'grid-cols-3'}`}>
            {post.images.map((img,i) => (
              <div key={i} className="rounded-xl overflow-hidden cursor-pointer" onClick={()=>setImgView(img)}
                style={{paddingBottom:post.images.length===1?'45%':'66%',position:'relative'}}>
                <img src={img} className="absolute inset-0 w-full h-full object-cover hover:scale-105 transition"/>
              </div>
            ))}
          </div>
        )}

        {/* tags */}
        {post.tags?.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {post.tags.map(t => <span key={t} className="tag">#{t}</span>)}
          </div>
        )}

        {/* stats & actions */}
        <div className="flex items-center justify-between pt-4 border-t border-purple-900/30">
          <div className="flex items-center gap-4">
            <button onClick={handleLike} className={`flex items-center gap-1.5 text-sm transition ${liked?'text-pink-400':'text-purple-400 hover:text-pink-400'}`}>
              {liked?'❤️':'🤍'} {likeCount}
            </button>
            <span className="flex items-center gap-1.5 text-sm text-purple-400">💬 {post.commentCount||0}</span>
            <span className="flex items-center gap-1.5 text-sm text-purple-400">👁 {post.viewCount||0}</span>
          </div>
          <div className="flex gap-3">
            <button onClick={handleSave} className={`text-sm transition ${saved?'text-yellow-400':'text-purple-400 hover:text-yellow-400'}`}>
              {saved?'⭐':'☆'} 收藏
            </button>
            <button onClick={handleReport} className="text-xs text-purple-500 hover:text-red-400 transition">举报</button>
          </div>
        </div>
      </div>

      {/* Comment input */}
      <div className="glass rounded-2xl p-4 mb-5">
        <h3 className="font-semibold text-purple-200 mb-3">发表评论</h3>
        {replyTo && (
          <div className="flex items-center gap-2 mb-2 text-xs text-purple-400">
            <span>回复 @{replyTo.username}</span>
            <button onClick={()=>setReplyTo(null)} className="text-red-400">✕</button>
          </div>
        )}
        <form onSubmit={submitComment} className="flex gap-2">
          <input className="inp flex-1" value={commentText}
            onChange={e=>setCommentText(e.target.value)}
            placeholder={user ? (replyTo?`回复 @${replyTo.username}…`:'说点什么…') : '登录后才能评论'} />
          <button type="submit" disabled={submitting||!user} className="btn-primary px-4 py-2 text-sm disabled:opacity-50">
            {submitting?'…':'发送'}
          </button>
        </form>
      </div>

      {/* Comments */}
      <div className="space-y-4">
        <h3 className="font-semibold text-purple-200 mb-2">全部评论 ({post.commentCount||0})</h3>
        {comments.length === 0 ? (
          <div className="text-center py-8 text-purple-500 text-sm">还没有评论，快来抢沙发～</div>
        ) : (
          comments.map(c => <CommentItem key={c._id} comment={c} onReply={(info)=>setReplyTo(info)} user={user} postId={id} onDelete={async ()=>{
            setComments(prev=>prev.filter(x=>x._id!==c._id));
            // 重新获取帖子信息以更新评论计数
            try {
              const pd = await api.get(`/posts/${id}`);
              setPost(pd.post);
            } catch {}
          }} />)
        )}
      </div>

      {/* Image viewer */}
      {imgView && <ImageViewer src={imgView} onClose={() => setImgView(null)} />}
    </div>
  )
}

function CommentItem({ comment: c, onReply, user, postId, onDelete }) {
  const [liked, setLiked] = useState(false)
  const [likeCount, setLikeCount] = useState(c.likeCount||0)
  const [expanded, setExpanded] = useState(false)

  const handleLike = async () => {
    if (!user) return toast.error('请先登录')
    try { const r = await api.post(`/posts/comments/${c._id}/like`); setLiked(r.liked); setLikeCount(r.likeCount) } catch {}
  }

  const handleDelete = async () => {
    if (!confirm('确认删除此评论？')) return
    try {
      await api.delete(`/posts/comments/${c._id}`)
      toast.success('删除成功')
      onDelete()
    } catch (err) {
      toast.error(err.message||'删除失败')
      console.error('删除评论失败:', err)
    }
  }

  const handleReport = async () => {
    if (!user) return toast.error('请先登录')
    if (!confirm('确认举报此评论？')) return
    toast.success('举报已提交')
  }

  return (
    <div className="glass rounded-xl p-4">
      <div className="flex items-start gap-3">
        {c.author?.avatar
          ? <img src={c.author.avatar} className="w-8 h-8 rounded-full object-cover flex-shrink-0"/>
          : <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-700 to-purple-900 flex items-center justify-center text-xs flex-shrink-0">{(c.author?.username||'?')[0]}</div>
        }
        <div className="flex-1">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-purple-200">{c.author?.username||'匿名'}</span>
              <span className="text-xs text-purple-500">{format(c.createdAt,'zh_CN')}</span>
            </div>
            <div className="flex gap-2">
              {user && user._id === c.author?._id && (
                <button onClick={handleDelete} className="text-xs text-red-400 hover:text-red-300">删除</button>
              )}
              {user && user._id !== c.author?._id && (
                <button onClick={handleReport} className="text-xs text-purple-500 hover:text-red-400">举报</button>
              )}
            </div>
          </div>
          <p className="text-sm text-purple-300">{c.content}</p>
          <div className="flex items-center gap-4 mt-2 text-xs text-purple-500">
            <button onClick={handleLike} className={`hover:text-pink-400 transition ${liked?'text-pink-400':''}`}>{liked?'❤️':'🤍'} {likeCount}</button>
            <button onClick={()=>onReply({parentId:c._id,userId:c.author?._id,username:c.author?.username})} className="hover:text-purple-300">回复</button>
          </div>
        </div>
      </div>

      {/* replies */}
      {c.replies?.length > 0 && (
        <div className="ml-11 mt-3 space-y-3 border-l border-purple-900/40 pl-3">
          {(expanded ? c.replies : c.replies.slice(0,2)).map(r => (
            <div key={r._id} className="flex items-start gap-2">
              <div className="w-6 h-6 rounded-full bg-gradient-to-br from-purple-700 to-purple-900 flex items-center justify-center text-xs flex-shrink-0">{(r.author?.username||'?')[0]}</div>
              <div>
                <span className="text-xs text-purple-300 font-medium">{r.author?.username}</span>
                {r.replyTo && <span className="text-xs text-purple-500"> → @{r.replyTo.username}</span>}
                <p className="text-xs text-purple-400 mt-0.5">{r.content}</p>
              </div>
            </div>
          ))}
          {c.replies.length > 2 && !expanded && (
            <button onClick={()=>setExpanded(true)} className="text-xs text-purple-500 hover:text-purple-300">展开 {c.replies.length-2} 条回复</button>
          )}
        </div>
      )}
    </div>
  )
}
