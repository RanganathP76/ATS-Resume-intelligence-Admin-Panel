export const rupees = (paise) =>
  `₹${((paise || 0) / 100).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`

const zone = { timeZone: 'Asia/Kolkata' }

export const dateTime = (value) =>
  value ? new Date(value).toLocaleString('en-IN', { ...zone, day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—'

export const dateOnly = (value) =>
  value ? new Date(value).toLocaleDateString('en-IN', { ...zone, day: 'numeric', month: 'short', year: 'numeric' }) : '—'

export const sentence = (value) => {
  const text = String(value || '').toLowerCase().replace(/_/g, ' ')
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export const PLAN_NAMES = { PLAN_1: 'Plan 1 · Report', PLAN_2: 'Plan 2 · Report + resume', PLAN_3: 'Plan 3 · Career service' }

const GOOD = ['PAID', 'COMPLETED', 'ACTIVE', 'APPROVED', 'MATCHED']
const BAD = ['FAILED', 'PAYMENT_FAILED', 'CANCELLED', 'REJECTED', 'REFUNDED']
const WARN = ['PENDING', 'PROCESSING', 'PENDING_PAYMENT', 'PAYMENT_INITIATED', 'ABANDONED', 'CREATED', 'ON_HOLD']
export const tone = (status) => (GOOD.includes(status) ? 'good' : BAD.includes(status) ? 'bad' : WARN.includes(status) ? 'warn' : '')
