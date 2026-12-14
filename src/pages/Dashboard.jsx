import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { getDashboard, getFunnel } from '../api/admin.js'
import { PLAN_NAMES, rupees, sentence } from '../lib/format.js'
import useList from '../lib/useList.js'
import './Dashboard.css'

const loadAll = async ({ days }) => {
  const [dashboard, funnel] = await Promise.all([getDashboard(), getFunnel(days)])
  return { dashboard, funnel }
}

const Stat = ({ label, value, note }) => (
  <div className="stat">
    <span className="stat__label">{label}</span>
    <span className="stat__value">{value}</span>
    {note && <span className="stat__note">{note}</span>}
  </div>
)

export default function Dashboard() {
  const { loading, error, data } = useList(loadAll, { days: 30 })

  return (
    <div className="stack">
      <h1>Dashboard</h1>
      {loading && <p role="status">Loading…</p>}
      {error && <p className="notice notice--error" role="alert">{error}</p>}
      {data && <Body dashboard={data.dashboard} funnel={data.funnel} />}
    </div>
  )
}

function Body({ dashboard, funnel }) {
  const { revenue, plans, checkoutsByStatus, premiumCasesByStatus, reports } = dashboard
  return (
    <>
      <section className="stats" aria-label="Revenue">
        <Stat label="Revenue, all time" value={rupees(revenue.totalPaise)} />
        <Stat label="Last 30 days" value={rupees(revenue.last30DaysPaise)} />
        <Stat label="Last 7 days" value={rupees(revenue.last7DaysPaise)} />
        <Stat label="Failed payments, 7 days" value={dashboard.failedPaymentsLast7Days} />
        <Stat label="Reports failed" value={reports.failed} note={`${reports.processing} processing now`} />
      </section>

      <section className="panel">
        <h2>Paid orders by plan</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Plan</th>
                <th className="num">Paid orders</th>
                <th className="num">Revenue</th>
                <th className="num">Checkouts started</th>
                <th className="num">Conversion</th>
                <th className="num">Abandoned</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(plans).map(([code, row]) => {
                const f = funnel.plans[code]
                return (
                  <tr key={code}>
                    <td>{PLAN_NAMES[code] || code}</td>
                    <td className="num">{row.paidOrders}</td>
                    <td className="num">{rupees(row.revenuePaise)}</td>
                    <td className="num">{f?.counts.STARTED ?? 0}</td>
                    <td className="num">{f?.rates.conversionRatePercent ?? 0}%</td>
                    <td className="num">{f?.rates.abandonRatePercent ?? 0}%</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <p className="muted">The funnel figures cover the last {funnel.days} days (India time). They hold counts only, no personal data, and survive after checkouts are deleted.</p>
      </section>

      <section className="panel">
        <h2>Checkouts started and paid, per day</h2>
        <div className="chart">
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={funnel.daily} margin={{ top: 8, right: 16, bottom: 0, left: 0 }}>
              <CartesianGrid stroke="#dde3ec" vertical={false} />
              <XAxis dataKey="day" tickFormatter={(d) => d.slice(5)} tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} width={32} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="started" name="Started" stroke="#566074" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="paid" name="Paid" stroke="#0e7c57" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      <div className="two">
        <section className="panel">
          <h2>Recent checkouts by status</h2>
          <StatusList counts={checkoutsByStatus} />
          <p className="muted">Checkouts are deleted after 72 hours, so this shows recent ones only.</p>
        </section>
        <section className="panel">
          <h2>Career cases by status</h2>
          <StatusList counts={premiumCasesByStatus} />
        </section>
      </div>
    </>
  )
}

function StatusList({ counts }) {
  const rows = Object.entries(counts || {})
  if (!rows.length) return <p className="muted">Nothing yet.</p>
  return (
    <ul className="statuslist">
      {rows.map(([status, count]) => (
        <li key={status}>
          <span>{sentence(status)}</span>
          <strong>{count}</strong>
        </li>
      ))}
    </ul>
  )
}
