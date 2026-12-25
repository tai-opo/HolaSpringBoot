import { useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom'
import Navbar from './Navbar'
import Customers from './Customers'
import Orders from './Orders'

function Login() {
  const [user, setUser] = useState('')
  const [password, setPassword] = useState('')
  const navigate = useNavigate()
  const login = async () => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: user, password }),
    })
    if (!res.ok) return
    const data = await res.json()
    localStorage.setItem('token', data.token)
    navigate('/customers')
  }
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="flex flex-col gap-2 w-64">
      <input className="border p-2" value={user} onChange={e => setUser(e.target.value)} placeholder="username" />
      <input className="border p-2" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="password" />
      <button className="bg-blue-500 text-white px-4 py-2" onClick={login}>Login</button>
      <button className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded" onClick={async () => {
        const backendUrl = `https://${window.location.hostname}:8444/api/auth/cert`;
        const res = await fetch(backendUrl, { credentials: 'include' })
        if (!res.ok) return
        const data = await res.json()
        localStorage.setItem('token', data.token)
        navigate('/customers')
      }}>Login con certificado</button>
    </div>
    </div>
  )
}

function Protected({ children }) {
  const token = localStorage.getItem('token')
  if (!token) return <Navigate to="/login" />
  return children
}

function Layout() {
  const location = useLocation()
  return (
    <>
      {location.pathname !== '/login' && <Navbar />}
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/customers" element={<Protected><Customers /></Protected>} />
        <Route path="/orders" element={<Protected><Orders /></Protected>} />
        <Route path="*" element={<Navigate to="/customers" />} />
      </Routes>
    </>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Layout />
    </BrowserRouter>
  )
}

export default App