import { sentence, tone } from '../lib/format.js'

export default function Badge({ status, children }) {
  const t = tone(status)
  return <span className={`badge${t ? ` badge--${t}` : ''}`}>{children || sentence(status)}</span>
}
