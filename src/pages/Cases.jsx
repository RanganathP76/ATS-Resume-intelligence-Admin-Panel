import { useState } from 'react'
import { Link } from 'react-router-dom'
import { getCases } from '../api/admin.js'
import Badge from '../components/Badge.jsx'
import Pagination from '../components/Pagination.jsx'
import { SERVICE_STATUSES, label } from '../lib/caseOptions.js'
import { dateTime } from '../lib/format.js'
import useList from '../lib/useList.js'

export default function Cases() {
  const [filters, setFilters] = useState({ status: '', assigned: '', q: '', page: 1 })
  const { loading, error, data } = useList(getCases, filters)
  const set = (name) => (event) => setFilters((f) => ({ ...f, [name]: event.target.value, page: 1 }))

  return (
    <div className="stack">
      <h1>Career cases</h1>
      <div className="panel">
        <div className="toolbar">
          <div className="field">
            <label htmlFor="q">Search name, email, phone or role</label>
            <input id="q" value={filters.q} onChange={set('q')} />
          </div>
          <div className="field">
            <label htmlFor="status">Status</label>
            <select id="status" value={filters.status} onChange={set('status')}>
              <option value="">All</option>
              {SERVICE_STATUSES.map(([value, text]) => (
                <option key={value} value={value}>{text}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="assigned">Assigned to</label>
            <select id="assigned" value={filters.assigned} onChange={set('assigned')}>
              <option value="">Anyone</option>
              <option value="me">Me</option>
              <option value="none">Nobody yet</option>
            </select>
          </div>
        </div>
        {error && <p className="notice notice--error" role="alert">{error}</p>}
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Customer</th><th>Role wanted</th><th>Status</th><th>Assigned</th><th>First contact</th><th>Paid</th></tr>
            </thead>
            <tbody>
              {data?.cases.map((c) => (
                <tr key={c.id}>
                  <td>
                    <Link to={`/cases/${c.id}`}>{c.customer?.name || 'Unknown'}</Link>
                    <div className="muted">{c.customer?.phone}</div>
                  </td>
                  <td>{c.targetRole || '—'}</td>
                  <td><Badge status={c.serviceStatus}>{label(SERVICE_STATUSES, c.serviceStatus)}</Badge></td>
                  <td>{c.assignedAdmin || <span className="muted">Nobody</span>}</td>
                  <td>{c.contactedAt ? dateTime(c.contactedAt) : <Badge status="PENDING">Not contacted</Badge>}</td>
                  <td>{dateTime(c.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {loading && <p className="empty" role="status">Loading…</p>}
          {data && data.cases.length === 0 && <p className="empty">No cases match.</p>}
        </div>
        <Pagination pagination={data?.pagination} onPage={(page) => setFilters((f) => ({ ...f, page }))} />
      </div>
    </div>
  )
}
