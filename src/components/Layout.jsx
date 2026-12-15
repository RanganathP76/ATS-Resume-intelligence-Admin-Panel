import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'
import './Layout.css'

const links = [
  { to: '/', label: 'Dashboard', manager: true, end: true },
  { to: '/orders', label: 'Orders' },
  { to: '/payments', label: 'Payments', manager: true },
  { to: '/checkouts', label: 'Checkouts' },
  { to: '/cases', label: 'Career cases' },
  { to: '/customers', label: 'Customers' },
  { to: '/team', label: 'Team' },
  { to: '/settings', label: 'Site settings', superOnly: true },
  { to: '/system', label: 'System check', superOnly: true },
]

export default function Layout() {
  const { admin, isManager, isSuper, signOut } = useAuth()
  return (
    <div className="shell">
      <aside className="shell__nav">
        <p className="shell__brand">ATS Resume Intelligence</p>
        <p className="shell__tag">Admin</p>
        <nav aria-label="Main">
          {links
            .filter((link) => (!link.manager || isManager) && (!link.superOnly || isSuper))
            .map((link) => (
              <NavLink key={link.to} to={link.to} end={link.end} className="shell__link">
                {link.label}
              </NavLink>
            ))}
        </nav>
        <div className="shell__who">
          <p>
            <strong>{admin.name}</strong>
            <br />
            <span>{admin.role.replace('_', ' ').toLowerCase()}</span>
          </p>
          <button className="btn btn--quiet btn--sm shell__out" onClick={() => signOut()}>
            Sign out
          </button>
        </div>
      </aside>
      <main className="shell__main">
        <Outlet />
      </main>
    </div>
  )
}
