import { useState } from 'react'
import { Link } from 'react-router-dom'
import { getOrders } from '../api/admin.js'
import Badge from '../components/Badge.jsx'
import Pagination from '../components/Pagination.jsx'
import { PLAN_NAMES, dateTime, rupees } from '../lib/format.js'
import useList from '../lib/useList.js'

export default function Orders() {
  const [filters, setFilters] = useState({ plan: '', paymentStatus: '', orderStatus: '', q: '', page: 1 })
  const { loading, error, data } = useList(getOrders, filters)
  const set = (name) => (event) => setFilters((f) => ({ ...f, [name]: event.target.value, page: 1 }))

  return (
    <div className="stack">
      <h1>Orders</h1>
      <div className="panel">
        <div className="toolbar">
          <div className="field">
            <label htmlFor="q">Order number starts with</label>
            <input id="q" value={filters.q} onChange={set('q')} placeholder="ATS-…" />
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
          <div className="field">
            <label htmlFor="pay">Payment</label>
            <select id="pay" value={filters.paymentStatus} onChange={set('paymentStatus')}>
              <option value="">Any</option>
              {['CREATED', 'PENDING', 'PAID', 'FAILED', 'REFUNDED'].map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="ord">Order status</label>
            <select id="ord" value={filters.orderStatus} onChange={set('orderStatus')}>
              <option value="">Any</option>
              {['PENDING_PAYMENT', 'PAID', 'PROCESSING', 'COMPLETED', 'FAILED', 'CANCELLED'].map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>
        {error && <p className="notice notice--error" role="alert">{error}</p>}
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Order</th>
                <th>Plan</th>
                <th className="num">Amount</th>
                <th>Payment</th>
                <th>Order status</th>
                <th>Report</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {data?.orders.map((o) => (
                <tr key={o.orderReference}>
                  <td><Link to={`/orders/${o.orderReference}`}>{o.orderReference}</Link></td>
                  <td>{PLAN_NAMES[o.plan] || o.plan}</td>
                  <td className="num">{rupees(o.amountPaise)}</td>
                  <td><Badge status={o.paymentStatus} /></td>
                  <td><Badge status={o.orderStatus} /></td>
                  <td>{o.report ? <><Badge status={o.report.status} /> {o.report.overall != null && <span className="muted">{o.report.overall}/100</span>}</> : '—'}</td>
                  <td>{dateTime(o.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {loading && <p className="empty" role="status">Loading…</p>}
          {data && data.orders.length === 0 && <p className="empty">No orders match these filters.</p>}
        </div>
        <Pagination pagination={data?.pagination} onPage={(page) => setFilters((f) => ({ ...f, page }))} />
      </div>
    </div>
  )
}
