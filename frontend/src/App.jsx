import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '')
  const [user, setUser] = useState('')
  const [customers, setCustomers] = useState([])

  const login = async () => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: user }),
    })
    const data = await res.json()
    localStorage.setItem('token', data.token)
    setToken(data.token)
  }

  useEffect(() => {
    if (!token) return
    fetch('/api/customers', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json()).then(setCustomers)
  }, [token])

  if (!token) {
    return (
      <div className="p-8">
        <input className="border p-2" value={user} onChange={e => setUser(e.target.value)} placeholder="username" />
        <button className="ml-2 bg-blue-500 text-white px-4 py-2" onClick={login}>Login</button>
      </div>
    )
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Customers</h1>
      <ul>{customers.map(c => <li key={c.id}>{c.nombre} {c.apellidos} - {c.email}</li>)}</ul>
    </div>
  )
}

export default App