import { useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom'
import Navbar from './Navbar'
import Customers from './Customers'
import Orders from './Orders'

function Login() {
  const [user, setUser] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const navigate = useNavigate()

  const login = async (e) => {
    e.preventDefault()
    setError(null)
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: user, password }),
      })
      if (!res.ok) {
        setError('Usuario o contraseña incorrectos')
        return
      }
      const data = await res.json()
      localStorage.setItem('token', data.token)
      navigate('/customers')
    } catch {
      setError('No se pudo conectar con el servidor')
    }
  }

  const loginWithCert = async () => {
    setError(null)
    try {
      const backendUrl = `https://${window.location.hostname}:8444/api/auth/cert`
      const res = await fetch(backendUrl, { credentials: 'include' })
      if (!res.ok) {
        let msg = 'Error al validar el certificado'
        try {
          const errData = await res.json()
          if (errData.message) msg = errData.message
        } catch {}
        setError(msg)
        return
      }
      const data = await res.json()
      localStorage.setItem('token', data.token)
      navigate('/customers')
    } catch {
      setError('No se pudo conectar con el servidor de certificados (:8444)')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center">
      <form onSubmit={login} className="flex flex-col gap-2 w-64">
        {error && <div className="text-sm text-red-500 bg-red-500/10 border border-red-500/30 rounded p-2">{error}</div>}
        <input className="border p-2" value={user} onChange={e => setUser(e.target.value)} placeholder="username" required />
        <input className="border p-2" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="password" required />
        <button type="submit" className="bg-blue-500 text-white px-4 py-2">Login</button>
        <button type="button" className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded" onClick={loginWithCert}>
          Login con certificado
        </button>
      </form>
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