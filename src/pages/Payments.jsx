import { useState } from 'react'
import { Link } from 'react-router-dom'
import { getPayments } from '../api/admin.js'
import Badge from '../components/Badge.jsx'
import Pagination from '../components/Pagination.jsx'
import { PLAN_NAMES, dateTime, rupees } from '../lib/format.js'
import useList from '../lib/useList.js'

export default function Payments() {
  const [filters, setFilters] = useState({ status: '', page: 1 })
  const { loading, error, data } = useList(getPayments, filters)

  return (
    <div className="stack">
      <h1>Payments</h1>
      <div className="panel">
        <div className="toolbar">
          <div className="field">
            <label htmlFor="status">Status</label>
            <select id="status" value={filters.status} onChange={(e) => setFilters({ status: e.target.value, page: 1 })}>
              <option value="">All</option>
              {['CREATED', 'PENDING', 'PAID', 'FAILED', 'REFUNDED'].map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>
        {error && <p className="notice notice--error" role="alert">{error}</p>}
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Order</th><th>Plan</th><th className="num">Amount</th><th>Status</th><th>Method</th><th>Payment id</th><th>Problem</th><th>When</th></tr>
            </thead>
            <tbody>
              {data?.payments.map((p) => (
                <tr key={p.razorpayOrderId}>
                  <td>{p.orderReference ? <Link to={`/orders/${p.orderReference}`}>{p.orderReference}</Link> : '—'}</td>
                  <td>{PLAN_NAMES[p.plan] || '—'}</td>
                  <td className="num">{rupees(p.amountPaise)}</td>
                  <td><Badge status={p.paymentStatus} /></td>
                  <td>{p.method || '—'}</td>
                  <td>{p.razorpayPaymentId || '—'}</td>
                  <td>{p.failureReason || '—'}</td>
                  <td>{dateTime(p.paidAt || p.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {loading && <p className="empty" role="status">Loading…</p>}
          {data && data.payments.length === 0 && <p className="empty">No payments match.</p>}
        </div>
        <Pagination pagination={data?.pagination} onPage={(page) => setFilters((f) => ({ ...f, page }))} />
      </div>
    </div>
  )
}
