import { useState, useEffect } from 'react'

export default function Customers() {
  const [customers, setCustomers] = useState([])
  const token = localStorage.getItem('token')
  useEffect(() => {
    if (!token) return
    fetch('/api/customers', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => {
        if (r.status === 403 || r.status === 401) {
          localStorage.removeItem('token')
          window.location.href = '/login'
          return []
        }
        return r.json()
      }).then(setCustomers)
  }, [token])
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Customers</h1>
      <ul>{customers.map(c => <li key={c.id}>{c.nombre} {c.apellidos} - {c.email}</li>)}</ul>
    </div>
  )
}