import { useState, useEffect, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import PostCard from '../components/PostCard'
import FloatingPostButton from '../components/FloatingPostButton'
import api from '../api'

const CATS = [
  { key:'all',     label:'全部' },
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

export default function Home() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [posts, setPosts] = useState([])
  const [hotPosts, setHotPosts] = useState([])
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(false)
  const [sort, setSort] = useState('latest')
  const [keyword, setKeyword] = useState('')
  const [searchInput, setSearchInput] = useState('')

  const category = searchParams.get('cat') || 'all'

  const fetchPosts = useCallback(async (pageNum) => {
    setLoading(true)
    try {
      const res = await api.get('/posts', { params: { page: pageNum, limit:12, category, sort, keyword } })
      setPosts(res.posts)
      setTotalPages(res.pages)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch {}
    setLoading(false)
  }, [category, sort, keyword])

  useEffect(() => {
    setPage(1)
    fetchPosts(1)
    api.get('/posts/hot').then(r => setHotPosts(r.posts)).catch(()=>{})
  }, [category, sort, keyword])

  const handleSearch = (e) => { e.preventDefault(); setKeyword(searchInput) }

  const handlePageChange = (newPage) => {
    setPage(newPage)
    fetchPosts(newPage)
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 relative">
      {/* Wing Decoration */}
      <div className="wing-decoration"></div>

      {/* Floating Post Button */}
      <FloatingPostButton />

      {/* Hero Banner */}
      <div className="relative rounded-3xl overflow-hidden mb-8 p-8 sm:p-10 lg:p-12"
        style={{background:'linear-gradient(135deg,#1a0a2e 0%,#2d0d5e 50%,#4a1a7a 100%)'}}>
        <div className="absolute inset-0 opacity-5" style={{
          background: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(74, 144, 226, 0.1) 2px, rgba(74, 144, 226, 0.1) 4px)',
        }}/>
        <div className="relative text-center">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black mb-4 grad-text tracking-tight">🎓 学 院 墙</h1>
          <p className="text-purple-200 text-lg sm:text-xl mb-2 tracking-widest font-medium">石家庄铁路职业技术学院</p>
          <p className="text-purple-300/70 text-sm sm:text-base tracking-[0.3em]">找同学 · 进圈子 · 交朋友</p>
          {/* Search */}
          <form onSubmit={handleSearch} className="flex mt-6 max-w-md mx-auto gap-2">
            <input className="inp flex-1" placeholder="搜索帖子、话题…" value={searchInput}
              onChange={e=>setSearchInput(e.target.value)} />
            <button type="submit" className="btn-primary px-6">搜索</button>
          </form>
        </div>
      </div>

      <div className="flex gap-6 lg:gap-8">
        {/* Main feed */}
        <div className="flex-1 min-w-0">
          {/* Category tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-5 scrollbar-none relative">
            {CATS.map(c => (
              <button key={c.key}
                onClick={() => setSearchParams(c.key === 'all' ? {} : { cat: c.key })}
                className={`relative whitespace-nowrap px-5 py-2.5 rounded-full text-sm font-semibold transition-all ${
                  category === c.key
                    ? 'bg-gradient-to-r from-purple-600 to-purple-800 text-white shadow-lg shadow-purple-500/30'
                    : 'text-purple-300 hover:bg-purple-900/40 hover:scale-105'
                }`}>
                {c.label}
                {/* 下划线高亮效果 */}
                {category === c.key && (
                  <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-12 h-0.5 bg-gradient-to-r from-transparent via-purple-400 to-transparent rounded-full animate-pulse"></span>
                )}
              </button>
            ))}
          </div>

          {/* Sort */}
          <div className="flex items-center gap-2 mb-4 text-sm">
            <span className="text-purple-400">排序：</span>
            {[['latest','最新'],['hot','最热'],['likes','最多赞']].map(([k,l]) => (
              <button key={k} onClick={()=>setSort(k)}
                className={`px-3 py-1 rounded-full transition ${sort===k?'bg-purple-700 text-white':'text-purple-400 hover:text-white'}`}>
                {l}
              </button>
            ))}
          </div>

          {keyword && (
            <div className="mb-4 flex items-center gap-2">
              <span className="text-purple-300 text-sm">搜索：<strong className="text-white">"{keyword}"</strong></span>
              <button onClick={()=>{setKeyword('');setSearchInput('')}} className="text-xs text-red-400 hover:text-red-300">✕ 清除</button>
            </div>
          )}

          {/* Post list */}
          {loading && posts.length === 0 ? (
            <div className="flex justify-center py-20"><div className="spinner"/></div>
          ) : posts.length === 0 ? (
            <div className="text-center py-20 text-purple-400">
              <div className="text-5xl mb-4">📭</div>
              <p className="text-lg">暂无帖子</p>
              <p className="text-sm mt-1 text-purple-500">成为第一个发帖的同学吧</p>
            </div>
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-2">
                {posts.map(p => <PostCard key={p._id} post={p} />)}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="pagination">
                  <button
                    onClick={() => handlePageChange(page - 1)}
                    disabled={page === 1}>
                    上一页
                  </button>
                  <span>第 {page} 页 / 共 {totalPages} 页</span>
                  <button
                    onClick={() => handlePageChange(page + 1)}
                    disabled={page === totalPages}>
                    下一页
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        {/* Sidebar - 只在桌面端显示 */}
        <aside className="hidden lg:block w-72 flex-shrink-0 space-y-4">
          {/* Hot ranking */}
          <div className="glass rounded-2xl p-4">
            <h3 className="font-bold text-sm mb-3 grad-text-gold flex items-center gap-1">🔥 热门帖子</h3>
            <div className="space-y-3">
              {hotPosts.slice(0,8).map((p,i) => (
                <a key={p._id} href={`/post/${p._id}`} className="flex items-start gap-2 hover:opacity-80 transition group">
                  <span className={`text-xs font-bold w-5 h-5 rounded flex items-center justify-center flex-shrink-0 mt-0.5 ${
                    i===0?'bg-yellow-500 text-black':i===1?'bg-gray-400 text-black':i===2?'bg-orange-700 text-white':'text-purple-500'
                  }`}>{i+1}</span>
                  <p className="text-xs text-purple-200 line-clamp-2 group-hover:text-white transition">{p.title}</p>
                </a>
              ))}
            </div>
          </div>

          {/* About */}
          <div className="glass rounded-2xl p-4 text-center">
            <div className="text-3xl mb-2">🚂</div>
            <h4 className="font-bold text-sm mb-1 text-purple-200">石铁职院学院墙</h4>
            <p className="text-xs text-purple-400 leading-relaxed">校园匿名社区，分享你的校园故事，找到志同道合的同学。</p>
          </div>
        </aside>
      </div>
    </div>
  )
}
