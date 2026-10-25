import { useState, useEffect } from 'react'

const empty = { nombre: '', apellidos: '', email: '', avatar: '' }

export default function Customers() {
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(empty)
  const token = localStorage.getItem('token')

  const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }

  const load = () => {
    setLoading(true)
    fetch('/api/customers', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => { if (!r.ok) throw new Error('Error al cargar'); return r.json() })
      .then(setCustomers).catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }

  useEffect(load, [token])

  const openCreate = () => { setEditing(null); setForm(empty); setModalOpen(true) }
  const openEdit = (c) => { setEditing(c); setForm({ nombre: c.nombre || '', apellidos: c.apellidos || '', email: c.email || '', avatar: c.avatar || '' }); setModalOpen(true) }

  const save = async (e) => {
    e.preventDefault()
    const url = editing ? `/api/customers/${editing.id}` : '/api/customers'
    const method = editing ? 'PUT' : 'POST'
    const res = await fetch(url, { method, headers, body: JSON.stringify(form) })
    if (!res.ok) return
    const saved = await res.json()
    setCustomers(prev => editing ? prev.map(c => c.id === saved.id ? saved : c) : [...prev, saved])
    setModalOpen(false)
  }

  const remove = async (id) => {
    if (!confirm('¿Eliminar cliente?')) return
    const res = await fetch(`/api/customers/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } })
    if (res.ok) setCustomers(prev => prev.filter(c => c.id !== id))
  }

  const filtered = customers.filter(c =>
    (c.nombre || '').toLowerCase().includes(search.toLowerCase()) ||
    (c.email || '').toLowerCase().includes(search.toLowerCase())
  )

  const initials = (c) => ((c.nombre || '')[0] || '') + ((c.apellidos || '')[0] || '')

  if (loading) return <div className="p-8 text-slate-300">Cargando...</div>
  if (error) return <div className="p-8 text-red-400">{error}</div>

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white">Clientes</h1>
        <div className="flex gap-3">
          <input className="bg-slate-800 border border-slate-700 rounded px-3 py-2 text-white" placeholder="Buscar..." value={search} onChange={e => setSearch(e.target.value)} />
          <button className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded" onClick={openCreate}>+ Nuevo Cliente</button>
        </div>
      </div>

      <div className="overflow-x-auto rounded border border-slate-800">
        <table className="w-full text-left">
          <thead className="bg-slate-900 text-slate-300">
            <tr>
              <th className="p-3">Avatar</th>
              <th className="p-3">Nombre</th>
              <th className="p-3">Email</th>
              <th className="p-3">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(c => (
              <tr key={c.id} className="border-t border-slate-800 hover:bg-slate-900/50">
                <td className="p-3">
                  {c.avatar ? <img src={c.avatar} alt="" className="w-8 h-8 rounded-full" /> :
                    <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white text-xs">{initials(c)}</div>}
                </td>
                <td className="p-3 text-white">{c.nombre} {c.apellidos}</td>
                <td className="p-3 text-slate-300">{c.email}</td>
                <td className="p-3 flex gap-2">
                  <button className="text-indigo-400 hover:text-indigo-300" onClick={() => openEdit(c)}>Editar</button>
                  <button className="text-red-400 hover:text-red-300" onClick={() => remove(c.id)}>Eliminar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <form onSubmit={save} className="bg-slate-900 border border-slate-700 rounded p-6 w-96 flex flex-col gap-3">
            <h2 className="text-xl font-bold text-white">{editing ? 'Editar Cliente' : 'Nuevo Cliente'}</h2>
            <input className="bg-slate-800 border border-slate-700 rounded px-3 py-2 text-white" placeholder="Nombre" value={form.nombre} onChange={e => setForm({ ...form, nombre: e.target.value })} required />
            <input className="bg-slate-800 border border-slate-700 rounded px-3 py-2 text-white" placeholder="Apellidos" value={form.apellidos} onChange={e => setForm({ ...form, apellidos: e.target.value })} />
            <input className="bg-slate-800 border border-slate-700 rounded px-3 py-2 text-white" placeholder="Email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
            <input className="bg-slate-800 border border-slate-700 rounded px-3 py-2 text-white" placeholder="Avatar URL" value={form.avatar} onChange={e => setForm({ ...form, avatar: e.target.value })} />
            <div className="flex justify-end gap-2">
              <button type="button" className="px-4 py-2 text-slate-300" onClick={() => setModalOpen(false)}>Cancelar</button>
              <button type="submit" className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded">Guardar</button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}