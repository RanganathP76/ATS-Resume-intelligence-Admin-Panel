import { useState } from 'react'
import { getCheckouts } from '../api/admin.js'
import Badge from '../components/Badge.jsx'
import Pagination from '../components/Pagination.jsx'
import { PLAN_NAMES, dateTime } from '../lib/format.js'
import useList from '../lib/useList.js'

export default function Checkouts() {
  const [filters, setFilters] = useState({ abandoned: 'true', status: '', plan: '', page: 1 })
  const { loading, error, data } = useList(getCheckouts, filters)
  const set = (name) => (event) => setFilters((f) => ({ ...f, [name]: event.target.value, page: 1 }))

  return (
    <div className="stack">
      <h1>Checkouts</h1>
      <div className="panel">
        <p className="muted">
          Checkouts are deleted automatically after 72 hours. Guests are shown an email only if they agreed to be contacted.
        </p>
        <div className="toolbar">
          <div className="field">
            <label htmlFor="abandoned">Show</label>
            <select id="abandoned" value={filters.abandoned} onChange={set('abandoned')}>
              <option value="true">Abandoned only</option>
              <option value="">All checkouts</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="plan">Plan</label>
            <select id="plan" value={filters.plan} onChange={set('plan')}>
              <option value="">All plans</option>
              <option value="PLAN_1">Plan 1</option>
              <option value="PLAN_2">Plan 2</option>
              <option value="PLAN_3">Plan 3</option>
            </select>
          </div>
        </div>
        {error && <p className="notice notice--error" role="alert">{error}</p>}
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Plan</th><th>Status</th><th>Role</th><th>Contact</th><th className="num">Idle (min)</th><th>Started</th></tr>
            </thead>
            <tbody>
              {data?.checkouts.map((c) => (
                <tr key={c.sessionId}>
                  <td>{PLAN_NAMES[c.plan] || c.plan}</td>
                  <td><Badge status={c.checkoutStatus} /></td>
                  <td>{c.targetRole || '—'}</td>
                  <td>
                    {c.contact ? (
                      <>
                        {c.contact.name && <div>{c.contact.name}</div>}
                        {c.contact.email && <div>{c.contact.email}</div>}
                        {c.contact.phone && <div>{c.contact.phone}</div>}
                      </>
                    ) : (
                      <span className="muted">Not shared</span>
                    )}
                  </td>
                  <td className="num">{c.idleMinutes}</td>
                  <td>{dateTime(c.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {loading && <p className="empty" role="status">Loading…</p>}
          {data && data.checkouts.length === 0 && <p className="empty">Nothing to show.</p>}
        </div>
        <Pagination pagination={data?.pagination} onPage={(page) => setFilters((f) => ({ ...f, page }))} />
      </div>
    </div>
  )
}
