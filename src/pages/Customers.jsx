import { useState } from 'react'
import { getCustomers } from '../api/admin.js'
import Badge from '../components/Badge.jsx'
import Pagination from '../components/Pagination.jsx'
import { dateOnly } from '../lib/format.js'
import useList from '../lib/useList.js'

export default function Customers() {
  const [filters, setFilters] = useState({ q: '', page: 1 })
  const { loading, error, data } = useList(getCustomers, filters)

  return (
    <div className="stack">
      <h1>Customers</h1>
      <div className="panel">
        <p className="muted">People who bought the career service (Plan 3). Instant-report buyers have no account.</p>
        <div className="toolbar">
          <div className="field">
            <label htmlFor="q">Search name, email or phone</label>
            <input id="q" value={filters.q} onChange={(e) => setFilters({ q: e.target.value, page: 1 })} />
          </div>
        </div>
        {error && <p className="notice notice--error" role="alert">{error}</p>}
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Name</th><th>Email</th><th>Phone</th><th className="num">Cases</th><th>Joined</th><th>Last sign-in</th><th>Flags</th></tr>
            </thead>
            <tbody>
              {data?.customers.map((c) => (
                <tr key={c.id}>
                  <td>{c.name}</td>
                  <td>{c.email}</td>
                  <td>{c.phone}</td>
                  <td className="num">{c.cases}</td>
                  <td>{dateOnly(c.createdAt)}</td>
                  <td>{dateOnly(c.lastLoginAt)}</td>
                  <td>
                    {c.deletionRequestedAt && <Badge status="FAILED">Asked to delete data ({dateOnly(c.deletionRequestedAt)})</Badge>}
                    {!c.isActive && <Badge status="CANCELLED">Inactive</Badge>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {loading && <p className="empty" role="status">Loading…</p>}
          {data && data.customers.length === 0 && <p className="empty">No customers yet.</p>}
        </div>
        <Pagination pagination={data?.pagination} onPage={(page) => setFilters((f) => ({ ...f, page }))} />
      </div>
    </div>
  )
}
