import { useState, useEffect, useMemo, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'

const empty = { customer: null, status: 'Pending', total: '', date: '' }
const PER_PAGE = 5

const statusKey = (status) => {
  const s = (status || '').toLowerCase()
  if (s.includes('paid') || s.includes('pag')) return 'paid'
  if (s.includes('deliver') || s.includes('entreg')) return 'delivered'
  if (s.includes('pend')) return 'pending'
  return 'other'
}

const statusBadge = (status) => {
  const key = statusKey(status)
  if (key === 'paid') return { cls: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30', icon: '✓', label: status }
  if (key === 'delivered') return { cls: 'bg-blue-500/20 text-blue-300 border-blue-500/30', icon: '🚚', label: status }
  if (key === 'pending') return { cls: 'bg-amber-500/20 text-amber-300 border-amber-500/30', icon: '⏱', label: status }
  return { cls: 'bg-slate-500/20 text-slate-300 border-slate-500/30', icon: '•', label: status }
}

export default function Orders() {
  const [orders, setOrders] = useState([])
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [actionError, setActionError] = useState(null)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [dateFilter, setDateFilter] = useState('')
  const [page, setPage] = useState(1)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(empty)
  const navigate = useNavigate()
  const token = localStorage.getItem('token')
  const auth = { Authorization: `Bearer ${token}` }
  const jsonHeaders = { ...auth, 'Content-Type': 'application/json' }

  const handleAuthError = useCallback((res) => {
    if (res.status === 401 || res.status === 403) {
      localStorage.removeItem('token')
      navigate('/login')
      return true
    }
    return false
  }, [navigate])

  useEffect(() => {
    let active = true
    const reqHeaders = { Authorization: `Bearer ${token}` }
    Promise.all([
      fetch('/api/orders', { headers: reqHeaders }),
      fetch('/api/customers', { headers: reqHeaders }),
    ])
      .then(async ([ro, rc]) => {
        if (handleAuthError(ro) || handleAuthError(rc)) return null
        if (!ro.ok || !rc.ok) throw new Error('Error al cargar pedidos')
        return [await ro.json(), await rc.json()]
      })
      .then(res => {
        if (!active || !res) return
        setOrders(res[0])
        setCustomers(res[1])
      })
      .catch(e => { if (active) setError(e.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [token, handleAuthError])

  const filtered = useMemo(() => orders.filter(o => {
    const q = search.toLowerCase()
    const matchSearch = (o.customer?.nombre || '').toLowerCase().includes(q) || (o.status || '').toLowerCase().includes(q)
    const matchStatus = !statusFilter || statusKey(o.status) === statusFilter
    const matchDate = !dateFilter || (o.date || '').startsWith(dateFilter)
    return matchSearch && matchStatus && matchDate
  }), [orders, search, statusFilter, dateFilter])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE))
  const currentPage = Math.min(page, totalPages)
  const pageItems = filtered.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE)
  const from = filtered.length === 0 ? 0 : (currentPage - 1) * PER_PAGE + 1
  const to = Math.min(currentPage * PER_PAGE, filtered.length)

  const openCreate = () => { setEditing(null); setForm(empty); setActionError(null); setModalOpen(true) }
  const openEdit = (o) => {
    setEditing(o)
    setActionError(null)
    setForm({ customer: o.customer ? { id: o.customer.id } : null, status: o.status || 'Pending', total: o.total || '', date: o.date || '' })
    setModalOpen(true)
  }

  const save = async (e) => {
    e.preventDefault()
    setActionError(null)
    const body = { ...form, customer: form.customer ? { id: form.customer.id } : null }
    const url = editing ? `/api/orders/${editing.id}` : '/api/orders'
    const method = editing ? 'PUT' : 'POST'
    const res = await fetch(url, { method, headers: jsonHeaders, body: JSON.stringify(body) })
    if (handleAuthError(res)) return
    if (!res.ok) {
      setActionError('No se pudo guardar el pedido')
      return
    }
    const saved = await res.json()
    const cust = customers.find(c => c.id === (form.customer?.id))
    if (cust) saved.customer = cust
    setOrders(prev => editing ? prev.map(o => o.id === saved.id ? saved : o) : [...prev, saved])
    setModalOpen(false)
  }

  const remove = async (id) => {
    if (!confirm('¿Eliminar pedido?')) return
    setActionError(null)
    const res = await fetch(`/api/orders/${id}`, { method: 'DELETE', headers: auth })
    if (handleAuthError(res)) return
    if (!res.ok) {
      setActionError('No se pudo eliminar el pedido')
      return
    }
    setOrders(prev => prev.filter(o => o.id !== id))
  }

  if (loading) return <div className="p-8 text-slate-300">Cargando...</div>
  if (error) return <div className="p-8 text-red-400">{error}</div>

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Pedidos</h1>
        <p className="text-slate-400 mt-1">Administración general</p>
      </div>

      {actionError && (
        <div className="p-3 rounded-lg border border-red-500/40 bg-red-500/10 text-red-300 text-sm">
          {actionError}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">🔍</span>
          <input className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-10 pr-3 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500" placeholder="Buscar por cliente o estado..." value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} />
        </div>
        <select className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2.5 text-slate-300" value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1) }}>
          <option value="">Estado...</option>
          <option value="paid">Pagado</option>
          <option value="delivered">Entregado</option>
          <option value="pending">Pendiente</option>
        </select>
        <input type="date" className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2.5 text-slate-300" value={dateFilter} onChange={e => { setDateFilter(e.target.value); setPage(1) }} />
        <button className="bg-violet-600 hover:bg-violet-500 text-white font-medium px-5 py-2.5 rounded-lg shadow-lg shadow-violet-600/30" onClick={openCreate}>+ Nuevo Pedido</button>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-950/50 text-slate-400 text-sm">
            <tr>
              <th className="p-4">ID</th>
              <th className="p-4">Cliente</th>
              <th className="p-4">Estado</th>
              <th className="p-4">Total</th>
              <th className="p-4">Fecha</th>
              <th className="p-4">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {pageItems.map(o => {
              const b = statusBadge(o.status)
              return (
                <tr key={o.id} className="border-t border-slate-800 hover:bg-slate-800/40 transition">
                  <td className="p-4 text-slate-300">#{o.id}</td>
                  <td className="p-4 text-white font-medium">{o.customer?.nombre} {o.customer?.apellidos}</td>
                  <td className="p-4"><span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs border ${b.cls}`}>{b.icon} {b.label}</span></td>
                  <td className="p-4 text-white font-semibold">$ {Number(o.total || 0).toFixed(2)}</td>
                  <td className="p-4 text-slate-400">{o.date}</td>
                  <td className="p-4">
                    <div className="flex gap-2">
                      <button className="p-2 rounded-lg border border-slate-700 text-slate-300 hover:text-white hover:border-indigo-500" onClick={() => openEdit(o)} title="Editar">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                      </button>
                      <button className="p-2 rounded-lg border border-slate-700 text-red-400 hover:text-red-300 hover:border-red-500" onClick={() => remove(o.id)} title="Eliminar">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
            {pageItems.length === 0 && (
              <tr><td colSpan="6" className="p-8 text-center text-slate-500">Sin resultados</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button className="px-3 py-1.5 rounded-lg border border-slate-700 text-slate-300 disabled:opacity-40" disabled={currentPage === 1} onClick={() => setPage(p => Math.max(1, p - 1))}>Anterior</button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => (
            <button key={n} onClick={() => setPage(n)} className={`w-9 h-9 rounded-lg border ${n === currentPage ? 'bg-violet-600 border-violet-600 text-white' : 'border-slate-700 text-slate-300 hover:border-violet-500'}`}>{n}</button>
          ))}
          <button className="px-3 py-1.5 rounded-lg border border-slate-700 text-slate-300 disabled:opacity-40" disabled={currentPage === totalPages} onClick={() => setPage(p => Math.min(totalPages, p + 1))}>Siguiente</button>
        </div>
        <p className="text-slate-400 text-sm">Mostrando {from} a {to} de {filtered.length}</p>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <form onSubmit={save} className="bg-slate-900 border border-slate-700 rounded-xl p-6 w-96 flex flex-col gap-3">
            <h2 className="text-xl font-bold text-white">{editing ? 'Editar Pedido' : 'Nuevo Pedido'}</h2>
            <select className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white" value={form.customer?.id || ''} onChange={e => setForm({ ...form, customer: { id: Number(e.target.value) } })} required>
              <option value="">Seleccionar cliente</option>
              {customers.map(c => <option key={c.id} value={c.id}>{c.nombre} {c.apellidos}</option>)}
            </select>
            <select className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white" value={form.status} onChange={e => setForm({ ...form, status: e.target.value })} required>
              {form.status && !['Paid', 'Delivered', 'Pending'].includes(form.status) && (
                <option value={form.status}>{form.status}</option>
              )}
              <option value="Pending">Pendiente</option>
              <option value="Paid">Pagado</option>
              <option value="Delivered">Entregado</option>
            </select>
            <input className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white" placeholder="Total" type="number" step="0.01" value={form.total} onChange={e => setForm({ ...form, total: e.target.value })} required />
            <input className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white" placeholder="Fecha" type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} required />
            <div className="flex justify-end gap-2">
              <button type="button" className="px-4 py-2 text-slate-300" onClick={() => setModalOpen(false)}>Cancelar</button>
              <button type="submit" className="bg-violet-600 hover:bg-violet-500 text-white px-4 py-2 rounded-lg">Guardar</button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}