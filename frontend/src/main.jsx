import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import App from './App'
import './index.css'

if (import.meta.env.DEV && import.meta.env.MODE !== 'connected' && new URLSearchParams(location.search).get('demo') === 'admin') {
  localStorage.setItem('cw_token', 'local-preview-admin')
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
      <Toaster position="top-center" toastOptions={{
        style: { background:'#2d0d5e', color:'#fff', border:'1px solid rgba(180,100,255,0.3)' }
      }} />
    </BrowserRouter>
  </React.StrictMode>
)
