import { useState, useEffect } from 'react'

export default function Orders() {
  const [orders, setOrders] = useState([])
  const token = localStorage.getItem('token')
  useEffect(() => {
    if (!token) return
    fetch('/api/orders', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => {
        if (r.status === 403 || r.status === 401) {
          localStorage.removeItem('token')
          window.location.href = '/login'
          return []
        }
        return r.json()
      }).then(setOrders)
  }, [token])
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Orders</h1>
      <table className="w-full border">
        <thead><tr><th>ID</th><th>Customer</th><th>Status</th><th>Total</th><th>Date</th></tr></thead>
        <tbody>
          {orders.map(o => (
            <tr key={o.id}>
              <td>{o.id}</td>
              <td>{o.customer?.nombre} {o.customer?.apellidos}</td>
              <td>{o.status}</td>
              <td>{o.total}</td>
              <td>{o.date}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}