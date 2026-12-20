import axios from 'axios'

const api = axios.create({ baseURL: '/api', timeout: 15000 })

api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('cw_token')
  if (token) cfg.headers.Authorization = `Bearer ${token}`
  return cfg
})

api.interceptors.response.use(
  res => res.data,
  async err => {
    const originalRequest = err.config
    if (!err.response && !originalRequest._retry) {
      originalRequest._retry = true
      await new Promise(resolve => setTimeout(resolve, 2000))
      return api(originalRequest)
    }
    return Promise.reject(err.response?.data || { message: '网络错误，请检查网络连接' })
  }
)

export default api
