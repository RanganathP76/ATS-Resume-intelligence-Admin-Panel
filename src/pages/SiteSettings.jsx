import { useEffect, useState } from 'react'
import './SiteSettings.css'
import { getSettings, saveSettings } from '../api/admin.js'

// One place for every detail the customer website shows. Saving updates the footer, the contact page and
// the policy pages within about a minute.
const GROUPS = [
  {
    title: 'Your business',
    hint: 'Shown on the website footer, About page and Contact page, and read out by Razorpay when they check your site.',
    fields: [
      { name: 'brandName', label: 'Website name', hint: 'The name in the header and footer.' },
      { name: 'businessName', label: 'Registered business name', hint: 'The legal name of the person or company that takes the payments.' },
      { name: 'businessAddress', label: 'Business address', wide: true },
      { name: 'gstin', label: 'GSTIN (if registered)', hint: '15 characters. Leave empty if you are not GST registered.' },
      { name: 'aboutText', label: 'About us text', wide: true, area: true, hint: 'A short paragraph. If empty, a default text is shown.' },
    ],
  },
  {
    title: 'Contact details',
    hint: 'Customers use these to reach you. They appear in the footer, on the Contact page, and in error messages.',
    fields: [
      { name: 'supportEmail', label: 'Support email', type: 'email' },
      { name: 'supportPhone', label: 'Support phone', type: 'tel', hint: 'For example +91 98765 43210.' },
      { name: 'whatsappNumber', label: 'WhatsApp number (optional)', type: 'tel' },
      { name: 'supportHours', label: 'Support hours', hint: 'For example Mon to Sat, 10 am to 6 pm IST.' },
    ],
  },
  {
    title: 'Complaints and policies',
    hint: 'Used inside the Privacy policy, Terms and Refund policy.',
    fields: [
      { name: 'grievanceName', label: 'Grievance officer name' },
      { name: 'grievanceEmail', label: 'Grievance officer email', type: 'email', hint: 'If empty, the support email is used.' },
      { name: 'governingCity', label: 'City whose courts decide disputes', hint: 'For example Bengaluru.' },
      { name: 'refundRequestDays', label: 'Days a customer has to ask for a refund', type: 'number' },
      { name: 'refundProcessingDays', label: 'How long a refund takes', hint: 'For example 5 to 7 working days.' },
      { name: 'premiumContactWithinWorkingDays', label: 'Career service: we contact the customer within (working days)', type: 'number' },
      { name: 'legalUpdatedOn', label: 'Policies last updated on', hint: 'For example 15 December 2026.' },
    ],
  },
]

const ALL = GROUPS.flatMap((group) => group.fields.map((field) => field.name))

export default function SiteSettings() {
  const [saved, setSaved] = useState(null)
  const [form, setForm] = useState(null)
  const [reviewed, setReviewed] = useState(false)
  const [error, setError] = useState(null)
  const [message, setMessage] = useState(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    getSettings()
      .then((data) => {
        setSaved(data)
        setForm(Object.fromEntries(ALL.map((name) => [name, data[name] ?? ''])))
        setReviewed(Boolean(data.legalReviewed))
      })
      .catch((failure) => setError(failure.message))
  }, [])

  if (error && !form) return <p className="notice notice--error" role="alert">{error}</p>
  if (!form) return <p className="muted">Loading…</p>

  const changed = ALL.filter((name) => String(form[name]) !== String(saved[name] ?? '')).length + (reviewed !== Boolean(saved.legalReviewed) ? 1 : 0)

  const submit = async (event) => {
    event.preventDefault()
    setBusy(true)
    setError(null)
    setMessage(null)
    try {
      const changes = {}
      for (const name of ALL) if (String(form[name]) !== String(saved[name] ?? '')) changes[name] = form[name]
      if (reviewed !== Boolean(saved.legalReviewed)) changes.legalReviewed = reviewed
      const next = await saveSettings(changes)
      setSaved(next)
      setForm(Object.fromEntries(ALL.map((name) => [name, next[name] ?? ''])))
      setReviewed(Boolean(next.legalReviewed))
      setMessage('Saved. The customer website shows the new details within about a minute.')
    } catch (failure) {
      setError(failure.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="stack" onSubmit={submit}>
      <h1>Site settings</h1>
      <p className="muted">
        Change a detail here once and it changes everywhere on the customer website: the footer, Contact, About, Pricing,
        Delivery, Privacy, Terms and Refund pages.
      </p>
      {message && <p className="notice notice--ok" role="status">{message}</p>}
      {error && <p className="notice notice--error" role="alert">{error}</p>}

      {GROUPS.map((group) => (
        <section className="panel" key={group.title}>
          <h2>{group.title}</h2>
          <p className="muted">{group.hint}</p>
          <div className="settings-grid">
            {group.fields.map((field) => (
              <div className={`field${field.wide ? ' settings-wide' : ''}`} key={field.name}>
                <label htmlFor={field.name}>{field.label}</label>
                {field.area ? (
                  <textarea id={field.name} rows={4} value={form[field.name]} onChange={(e) => setForm({ ...form, [field.name]: e.target.value })} />
                ) : (
                  <input
                    id={field.name}
                    type={field.type || 'text'}
                    min={field.type === 'number' ? 1 : undefined}
                    value={form[field.name]}
                    onChange={(e) => setForm({ ...form, [field.name]: e.target.value })}
                  />
                )}
                {field.hint && <small className="muted">{field.hint}</small>}
              </div>
            ))}
          </div>
        </section>
      ))}

      <section className="panel">
        <h2>Legal review</h2>
        <p className="muted">
          Until you switch this on, every policy page shows a red &quot;Draft, not yet reviewed&quot; banner. Switch it on only
          after a qualified person has read the Privacy policy, Terms and Refund policy and the details above are filled in.
        </p>
        <label className="settings-check">
          <input type="checkbox" checked={reviewed} onChange={(e) => setReviewed(e.target.checked)} />
          The policy pages have been reviewed
        </label>
      </section>

      <div>
        <button className="btn" type="submit" disabled={busy || changed === 0}>
          {busy ? 'Saving…' : changed ? `Save ${changed} change${changed === 1 ? '' : 's'}` : 'No changes to save'}
        </button>
      </div>
    </form>
  )
}
