import { useCallback, useState } from 'react'
import { createAdmin, getTeam, updateAdmin } from '../api/admin.js'
import { useAuth } from '../auth/AuthContext.jsx'
import Badge from '../components/Badge.jsx'
import { dateTime, sentence } from '../lib/format.js'
import useList from '../lib/useList.js'

const fetchTeam = () => getTeam()
const blank = { name: '', email: '', password: '', role: 'SUPPORT' }

export default function Team() {
  const { admin, isSuper } = useAuth()
  const { loading, error, data, reload } = useList(fetchTeam, {})
  const [form, setForm] = useState(blank)
  const [message, setMessage] = useState(null)
  const [busy, setBusy] = useState(false)

  const run = useCallback(
    async (action, success) => {
      setBusy(true)
      setMessage(null)
      try {
        await action()
        setMessage({ tone: 'ok', text: success })
        reload()
        return true
      } catch (failure) {
        setMessage({ tone: 'error', text: failure.message })
        return false
      } finally {
        setBusy(false)
      }
    },
    [reload],
  )

  const add = async (event) => {
    event.preventDefault()
    if (await run(() => createAdmin(form), 'Team member added.')) setForm(blank)
  }

  return (
    <div className="stack">
      <h1>Team</h1>
      {message && <p className={`notice notice--${message.tone}`} role="status">{message.text}</p>}
      <section className="panel">
        {error && <p className="notice notice--error" role="alert">{error}</p>}
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Last sign-in</th>{isSuper && <th>Actions</th>}</tr>
            </thead>
            <tbody>
              {data?.admins.map((a) => (
                <tr key={a.id}>
                  <td>{a.name}</td>
                  <td>{a.email}</td>
                  <td>{sentence(a.role)}</td>
                  <td><Badge status={a.isActive ? 'ACTIVE' : 'CANCELLED'}>{a.isActive ? 'Active' : 'Turned off'}</Badge></td>
                  <td>{dateTime(a.lastLoginAt)}</td>
                  {isSuper && (
                    <td>
                      {a.role !== 'SUPER_ADMIN' && a.id !== admin.id && (
                        <>
                          <button className="btn btn--quiet btn--sm" disabled={busy} onClick={() => run(() => updateAdmin(a.id, { isActive: !a.isActive }), a.isActive ? 'Access turned off.' : 'Access turned on.')}>
                            {a.isActive ? 'Turn off' : 'Turn on'}
                          </button>{' '}
                          <button className="btn btn--quiet btn--sm" disabled={busy} onClick={() => run(() => updateAdmin(a.id, { role: a.role === 'ADMIN' ? 'SUPPORT' : 'ADMIN' }), 'Role changed.')}>
                            Make {a.role === 'ADMIN' ? 'support' : 'admin'}
                          </button>
                        </>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
          {loading && <p className="empty" role="status">Loading…</p>}
        </div>
      </section>

      {isSuper ? (
        <form className="panel stack" onSubmit={add}>
          <h2>Add a team member</h2>
          <div className="toolbar">
            <div className="field"><label htmlFor="n">Name</label><input id="n" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
            <div className="field"><label htmlFor="e">Email</label><input id="e" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></div>
            <div className="field"><label htmlFor="p">Password (10+ characters)</label><input id="p" type="password" autoComplete="new-password" minLength={10} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required /></div>
            <div className="field">
              <label htmlFor="r">Role</label>
              <select id="r" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                <option value="SUPPORT">Support, works on cases</option>
                <option value="ADMIN">Admin, also sees money and can assign</option>
              </select>
            </div>
          </div>
          <div><button className="btn" type="submit" disabled={busy}>Add team member</button></div>
        </form>
      ) : (
        <p className="muted">Only the super admin can add or change team members.</p>
      )}
    </div>
  )
}
