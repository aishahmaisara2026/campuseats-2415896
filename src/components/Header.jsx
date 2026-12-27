import { NavLink, useNavigate } from 'react-router'
import { useCart } from '../hooks/useCart.js'
import { useAuth } from '../hooks/useAuth.js'
import {useInstallPrompt} from '../hooks/useInstallPrompt'

export function Header() {
  const { user, profile, role, logout } = useAuth()
  const navigate = useNavigate()
  const {canInstall, install} = useInstallPrompt()

  const {count} = useCart()

  async function handleLogout() {
    await logout()
    navigate('/')
  }

  return (
    <header className="header">
      <h1 className="logo">CampusEats</h1>
      <nav className="nav">
        <NavLink to="/">Vendors</NavLink>
        {role === 'vendor' && <NavLink to="/dashboard">Dashboard</NavLink>}
        {role === 'admin' && <NavLink to="/admin">Admin</NavLink>}
        {role === 'student' && <NavLink to="/become-vendor">Sell Food</NavLink>}
        { user && <NavLink to="/orders">My Orders</NavLink>}
        <NavLink to="/cart" className="cart">
          Cart <span className="badge">{count}</span>
        </NavLink>
        {user ? (
          <>
            <span className="user-name">Hi, { profile?.name ||user.displayName || user.email} ({role})</span>
            <button type="button" className="link" onClick={handleLogout}>
              Log out
            </button>
          </>
        ) : (
          <NavLink to="/login">Log in</NavLink>
        )}
        {canInstall && (
          <button type="button" className="btn" onClick={install}>
            Install app
          </button>
        )}
      </nav>
    </header>
  )
}
