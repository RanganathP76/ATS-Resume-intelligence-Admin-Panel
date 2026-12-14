import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getOrder, retryProcessing } from '../api/admin.js'
import { useAuth } from '../auth/AuthContext.jsx'
import Badge from '../components/Badge.jsx'
import { PLAN_NAMES, dateTime, rupees } from '../lib/format.js'
import useList from '../lib/useList.js'

// Defined once so the list hook does not reload on every render.
const fetchOrder = ({ reference }) => getOrder(reference)

const Row = ({ label, children }) => (
  <div className="kv">
    <dt>{label}</dt>
    <dd>{children}</dd>
  </div>
)

export default function OrderDetail() {
  const { reference } = useParams()
  const { isManager } = useAuth()
  const { loading, error, data, reload } = useList(fetchOrder, { reference })
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState(null)

  const retry = async () => {
    if (!window.confirm('Run the report again for this order? Use this only for a paid order whose report failed.')) return
    setBusy(true)
    setMessage(null)
    try {
      const result = await retryProcessing(reference)
      setMessage({ tone: 'ok', text: result.message })
      setTimeout(reload, 2500)
    } catch (failure) {
      setMessage({ tone: 'error', text: failure.message })
    } finally {
      setBusy(false)
    }
  }

  const retryable = data && isManager && data.order.paymentStatus === 'PAID' && data.report && data.report.status !== 'COMPLETED'

  return (
    <div className="stack">
      <p><Link to="/orders">← All orders</Link></p>
      <h1>Order {reference}</h1>
      {loading && !data && <p role="status">Loading…</p>}
      {error && <p className="notice notice--error" role="alert">{error}</p>}
      {message && <p className={`notice notice--${message.tone}`} role="status">{message.text}</p>}
      {data && (
        <>
          <section className="panel">
            <h2>Order</h2>
            <dl className="kvs">
              <Row label="Plan">{PLAN_NAMES[data.order.plan] || data.order.plan}</Row>
              <Row label="Amount">{rupees(data.order.amountPaise)}</Row>
              <Row label="Payment"><Badge status={data.order.paymentStatus} /></Row>
              <Row label="Order status"><Badge status={data.order.orderStatus} /></Row>
              <Row label="Processing attempts">{data.order.processingAttempts}</Row>
              <Row label="Created">{dateTime(data.order.createdAt)}</Row>
              {data.premiumCase && (
                <Row label="Career case"><Link to={`/cases/${data.premiumCase.id}`}>Open the case</Link></Row>
              )}
            </dl>
          </section>

          <section className="panel">
            <h2>Payments</h2>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Razorpay order</th><th>Payment id</th><th>Status</th><th>Method</th><th>Signature</th><th>Paid</th><th>Problem</th></tr>
                </thead>
                <tbody>
                  {data.payments.map((p) => (
                    <tr key={p.razorpayOrderId}>
                      <td>{p.razorpayOrderId}</td>
                      <td>{p.razorpayPaymentId || '—'}</td>
                      <td><Badge status={p.paymentStatus} /></td>
                      <td>{p.method || '—'}</td>
                      <td>{p.signatureVerified ? 'Checked' : 'Not checked'}</td>
                      <td>{dateTime(p.paidAt)}</td>
                      <td>{p.failureReason || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {data.payments.length === 0 && <p className="empty">No payment attempt yet.</p>}
            </div>
          </section>

          {data.report && (
            <section className="panel">
              <h2>Report</h2>
              <dl className="kvs">
                <Row label="Reference">{data.report.reportReference}</Row>
                <Row label="Status"><Badge status={data.report.status} /></Row>
                <Row label="Overall score">{data.report.overall ?? '—'}</Row>
                <Row label="Improved resume">{data.report.hasImprovedResume ? 'Yes' : 'No'}</Row>
                <Row label="Expires">{dateTime(data.report.expiresAt)}</Row>
                {data.report.failureReason && <Row label="Failure reason">{data.report.failureReason}</Row>}
                {data.report.ai && (
                  <Row label="AI">
                    {data.report.ai.provider} · {data.report.ai.model}
                    {data.report.ai.usage && <> · {data.report.ai.usage.inputTokens} tokens in, {data.report.ai.usage.outputTokens} out</>}
                  </Row>
                )}
              </dl>
              {retryable && (
                <button className="btn btn--sm" onClick={retry} disabled={busy}>
                  {busy ? 'Restarting…' : 'Run the report again'}
                </button>
              )}
              <p className="muted">The report itself is private to the customer. Support sees status and scores only.</p>
            </section>
          )}

          {data.checkout && (
            <section className="panel">
              <h2>Checkout progress</h2>
              <ol className="history">
                {data.checkout.history.map((h, i) => (
                  <li key={`${h.status}-${i}`}>
                    <Badge status={h.status} /> <span className="muted">{dateTime(h.at)}</span> {h.note && <span>· {h.note}</span>}
                  </li>
                ))}
              </ol>
            </section>
          )}
        </>
      )}
    </div>
  )
}
