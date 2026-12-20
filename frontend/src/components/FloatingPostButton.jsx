import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import toast from 'react-hot-toast'

export default function FloatingPostButton() {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const [isHovered, setIsHovered] = useState(false)

  const handleClick = () => {
    if (!user) {
      toast.error('请先登录')
      navigate('/login')
      return
    }
    navigate('/profile?tab=1')
  }

  return (
    <button
      onClick={handleClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="fixed bottom-8 right-8 z-50 floating-post-btn"
      aria-label="发布新帖"
    >
      <div className="relative">
        {/* 同心圆扩散发光效果 */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="ripple-ring"></div>
          <div className="ripple-ring" style={{ animationDelay: '0.5s' }}></div>
          <div className="ripple-ring" style={{ animationDelay: '1s' }}></div>
        </div>

        {/* 主按钮 */}
        <div className="relative w-16 h-16 rounded-full bg-gradient-to-br from-purple-600 to-purple-800 flex items-center justify-center text-white text-2xl shadow-2xl transition-all duration-300 hover:scale-110 hover:shadow-purple-500/50">
          {isHovered ? '✏️' : '➕'}
        </div>

        {isHovered && (
          <span className="absolute right-20 top-1/2 -translate-y-1/2 whitespace-nowrap bg-purple-900/95 backdrop-blur-sm text-white px-4 py-2 rounded-lg text-sm font-medium shadow-xl animate-fadeIn">
            发布新帖
          </span>
        )}
      </div>
      <style>{`
        .floating-post-btn {
          animation: floatBounce 3s ease-in-out infinite;
        }

        .ripple-ring {
          position: absolute;
          width: 100%;
          height: 100%;
          border-radius: 50%;
          border: 2px solid rgba(168, 85, 247, 0.6);
          animation: rippleExpand 2s ease-out infinite;
        }

        @keyframes rippleExpand {
          0% {
            transform: scale(1);
            opacity: 0.8;
          }
          100% {
            transform: scale(2.5);
            opacity: 0;
          }
        }

        @keyframes floatBounce {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }

        @keyframes fadeIn {
          from { opacity: 0; transform: translateX(10px) translateY(-50%); }
          to { opacity: 1; transform: translateX(0) translateY(-50%); }
        }

        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }
      `}</style>
    </button>
  )
}
