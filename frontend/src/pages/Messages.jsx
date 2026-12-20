import { useState, useEffect, useRef } from 'react'
import { useAuthStore } from '../store/authStore'
import api from '../api'
import toast from 'react-hot-toast'

export default function Messages() {
  const { user } = useAuthStore()
  const [conversations, setConversations] = useState([])
  const [selectedUser, setSelectedUser] = useState(null)
  const [messages, setMessages] = useState([])
  const [newMessage, setNewMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const messagesEndRef = useRef(null)

  useEffect(() => {
    loadConversations()
  }, [])

  useEffect(() => {
    if (selectedUser) {
      loadMessages(selectedUser._id)
    }
  }, [selectedUser])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const loadConversations = async () => {
    try {
      const res = await api.get('/messages/conversations')
      setConversations(res.conversations)
    } catch (err) {
      toast.error('加载会话列表失败')
    }
  }

  const loadMessages = async (userId) => {
    try {
      setLoading(true)
      const res = await api.get(`/messages/${userId}`)
      setMessages(res.messages)
    } catch (err) {
      toast.error('加载消息失败')
    } finally {
      setLoading(false)
    }
  }

  const sendMessage = async (e) => {
    e.preventDefault()
    if (!newMessage.trim() || !selectedUser) return

    try {
      const res = await api.post('/messages', {
        receiverId: selectedUser._id,
        content: newMessage.trim()
      })
      setMessages([...messages, res.message])
      setNewMessage('')
      loadConversations()
    } catch (err) {
      toast.error('发送失败')
    }
  }

  const formatTime = (date) => {
    const d = new Date(date)
    const now = new Date()
    const diff = now - d

    if (diff < 60000) return '刚刚'
    if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}小时前`
    return `${d.getMonth() + 1}/${d.getDate()}`
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 h-[calc(100vh-120px)]">
      <div className="glass rounded-2xl overflow-hidden h-full flex">
        {/* 会话列表 */}
        <div className="w-80 border-r border-purple-900/30 flex flex-col">
          <div className="p-4 border-b border-purple-900/30">
            <h2 className="text-xl font-bold text-white">私信</h2>
          </div>
          <div className="flex-1 overflow-y-auto">
            {conversations.length === 0 ? (
              <div className="text-center py-10 text-purple-400">
                <div className="text-4xl mb-2">💬</div>
                <p>暂无会话</p>
              </div>
            ) : (
              conversations.map((conv) => (
                <div
                  key={conv.user._id}
                  onClick={() => setSelectedUser(conv.user)}
                  className={`p-4 border-b border-purple-900/20 cursor-pointer transition hover:bg-purple-900/20 ${
                    selectedUser?._id === conv.user._id ? 'bg-purple-900/30' : ''
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {conv.user.avatar ? (
                      <img src={conv.user.avatar} className="w-12 h-12 rounded-full object-cover" alt="" />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-600 to-purple-900 flex items-center justify-center text-white font-semibold">
                        {conv.user.username[0]}
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="font-semibold text-white truncate">{conv.user.username}</p>
                        {conv.unreadCount > 0 && (
                          <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
                            {conv.unreadCount}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-purple-400 truncate">
                        {conv.lastMessage.content}
                      </p>
                      <p className="text-xs text-purple-500 mt-0.5">
                        {formatTime(conv.lastMessage.createdAt)}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* 聊天区域 */}
        <div className="flex-1 flex flex-col">
          {selectedUser ? (
            <>
              {/* 聊天头部 */}
              <div className="p-4 border-b border-purple-900/30 flex items-center gap-3">
                {selectedUser.avatar ? (
                  <img src={selectedUser.avatar} className="w-10 h-10 rounded-full object-cover" alt="" />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-600 to-purple-900 flex items-center justify-center text-white font-semibold">
                    {selectedUser.username[0]}
                  </div>
                )}
                <div>
                  <p className="font-semibold text-white">{selectedUser.username}</p>
                </div>
              </div>

              {/* 消息列表 */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {loading ? (
                  <div className="text-center py-10 text-purple-400">加载中...</div>
                ) : messages.length === 0 ? (
                  <div className="text-center py-10 text-purple-400">
                    <div className="text-4xl mb-2">👋</div>
                    <p>开始聊天吧</p>
                  </div>
                ) : (
                  messages.map((msg) => {
                    const isMe = msg.sender._id === user._id
                    return (
                      <div key={msg._id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-md ${isMe ? 'order-2' : 'order-1'}`}>
                          <div
                            className={`px-4 py-2 rounded-2xl ${
                              isMe
                                ? 'bg-gradient-to-r from-purple-600 to-purple-700 text-white'
                                : 'bg-purple-900/40 text-purple-100'
                            }`}
                          >
                            <p className="break-words">{msg.content}</p>
                          </div>
                          <p className={`text-xs text-purple-500 mt-1 ${isMe ? 'text-right' : 'text-left'}`}>
                            {formatTime(msg.createdAt)}
                          </p>
                        </div>
                      </div>
                    )
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* 输入框 */}
              <form onSubmit={sendMessage} className="p-4 border-t border-purple-900/30">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="输入消息..."
                    className="inp flex-1"
                  />
                  <button type="submit" className="btn-primary px-6" disabled={!newMessage.trim()}>
                    发送
                  </button>
                </div>
              </form>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-purple-400">
              <div className="text-center">
                <div className="text-6xl mb-4">💬</div>
                <p className="text-lg">选择一个会话开始聊天</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
