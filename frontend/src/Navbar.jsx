import { Link, useNavigate } from 'react-router-dom'

export default function Navbar() {
  const navigate = useNavigate()
  const logout = () => {
    localStorage.removeItem('token')
    navigate('/login')
  }
  return (
    <nav className="bg-indigo-600 text-white p-4 flex gap-4">
      <Link to="/customers">Customers</Link>
      <Link to="/orders">Orders</Link>
      <button onClick={logout} className="ml-auto">Logout</button>
    </nav>
  )
}