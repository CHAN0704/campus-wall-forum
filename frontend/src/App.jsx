import { Routes, Route, Navigate } from 'react-router-dom'
import { useEffect } from 'react'
import { useAuthStore } from './store/authStore'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import PostDetail from './pages/PostDetail'
import Login from './pages/Login'
import Register from './pages/Register'
import Profile from './pages/Profile'
import Messages from './pages/Messages'
import Admin from './pages/Admin'

const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuthStore()
  if (loading) return <div className="flex justify-center items-center min-h-screen"><div className="spinner"/></div>
  return user ? children : <Navigate to="/login" replace />
}

const AdminRoute = ({ children }) => {
  const { user, loading } = useAuthStore()
  if (loading) return <div className="flex justify-center items-center min-h-screen"><div className="spinner"/></div>
  return user?.role === 'admin' ? children : <Navigate to="/" replace />
}

export default function App() {
  const init = useAuthStore(s => s.init)

  useEffect(() => {
    init()

    // 移动端返回键优化：直接退出应用而不是返回历史记录
    const handleBackButton = (e) => {
      if (window.history.length <= 1) {
        e.preventDefault()
        if (window.confirm('确定要退出应用吗？')) {
          window.close()
        }
      }
    }

    window.addEventListener('popstate', handleBackButton)
    return () => window.removeEventListener('popstate', handleBackButton)
  }, [])

  return (
    <div className="page-bg">
      <Routes>
        <Route path="/admin/*" element={<AdminRoute><Admin /></AdminRoute>} />
        <Route path="*" element={
          <>
            <Navbar />
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/post/:id" element={<PostDetail />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
              <Route path="/messages" element={<PrivateRoute><Messages /></PrivateRoute>} />
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </>
        } />
      </Routes>
    </div>
  )
}
