import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  addCaseNote, addContactLog, addJob, assignCase, deleteJob, downloadResume, getCase, getTeam,
  saveResumeReview, setCaseStatus, updateJob,
} from '../api/admin.js'
import { useAuth } from '../auth/AuthContext.jsx'
import Badge from '../components/Badge.jsx'
import { APPLICATION_STATUSES, CHANNELS, ELIGIBILITY, SERVICE_STATUSES, label } from '../lib/caseOptions.js'
import { dateTime, rupees } from '../lib/format.js'
import useList from '../lib/useList.js'
import './CaseDetail.css'

const fetchCase = ({ id }) => getCase(id)
const fetchTeam = () => getTeam()
const blankJob = { company: '', jobTitle: '', jobUrl: '', location: '' }

export default function CaseDetail() {
  const { id } = useParams()
  const { admin, isManager } = useAuth()
  const { loading, error, data: c, reload } = useList(fetchCase, { id })
  const team = useList(fetchTeam, {})
  const [message, setMessage] = useState(null)
  const [busy, setBusy] = useState(false)
  const [contact, setContact] = useState({ channel: 'PHONE', summary: '' })
  const [note, setNote] = useState('')
  const [review, setReview] = useState('')
  const [job, setJob] = useState(blankJob)

  useEffect(() => {
    if (c) setReview(c.resumeReview?.notes || '')
  }, [c])

  // One place runs every action, so each one shows the same busy state and message.
  const act = useCallback(
    async (action, success, after) => {
      setBusy(true)
      setMessage(null)
      try {
        await action()
        if (success) setMessage({ tone: 'ok', text: success })
        after?.()
        reload()
      } catch (failure) {
        setMessage({ tone: 'error', text: failure.message })
      } finally {
        setBusy(false)
      }
    },
    [reload],
  )

  if (loading && !c) return <p role="status">Loading…</p>
  if (error && !c) return <div className="stack"><p><Link to="/cases">← All cases</Link></p><p className="notice notice--error" role="alert">{error}</p></div>
  if (!c) return null

  const mine = c.assignedAdmin && c.assignedAdmin === admin.name
  const closed = ['COMPLETED', 'CANCELLED'].includes(c.serviceStatus)
  const profile = c.careerProfile || {}
  const admins = (team.data?.admins || []).filter((a) => a.isActive)

  return (
    <div className="stack">
      <p><Link to="/cases">← All cases</Link></p>
      <h1>{c.customer?.name || 'Career case'}</h1>
      {message && <p className={`notice notice--${message.tone}`} role={message.tone === 'error' ? 'alert' : 'status'}>{message.text}</p>}
      {c.customer?.deletionRequestedAt && (
        <p className="notice notice--error" role="alert">
          This customer asked for their data to be deleted on {dateTime(c.customer.deletionRequestedAt)}.
        </p>
      )}

      <section className="panel">
        <h2>Customer and case</h2>
        <dl className="kvs">
          <div className="kv"><dt>Phone</dt><dd>{c.customer?.phone}</dd></div>
          <div className="kv"><dt>Email</dt><dd>{c.customer?.email}</dd></div>
          <div className="kv"><dt>Paid</dt><dd>{c.order ? <>{rupees(c.order.amountPaise)} · <Link to={`/orders/${c.order.orderReference}`}>{c.order.orderReference}</Link></> : '—'}</dd></div>
          <div className="kv"><dt>Case opened</dt><dd>{dateTime(c.createdAt)}</dd></div>
          <div className="kv"><dt>First contact</dt><dd>{c.contactedAt ? dateTime(c.contactedAt) : 'Not contacted yet'}</dd></div>
        </dl>
        <div className="toolbar">
          <div className="field">
            <label htmlFor="status">Status</label>
            <select id="status" value={c.serviceStatus} disabled={busy} onChange={(e) => act(() => setCaseStatus(id, e.target.value), 'Status updated.')}>
              {SERVICE_STATUSES.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="assign">Assigned to</label>
            {isManager ? (
              <select id="assign" value={admins.find((a) => a.name === c.assignedAdmin)?.id || ''} disabled={busy}
                onChange={(e) => act(() => assignCase(id, e.target.value || null), 'Assignment updated.')}>
                <option value="">Nobody</option>
                {admins.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
              </select>
            ) : (
              <div className="inline">
                <span>{c.assignedAdmin || 'Nobody'}</span>
                {!mine && !c.assignedAdmin && <button className="btn btn--sm" disabled={busy} onClick={() => act(() => assignCase(id, admin.id), 'The case is yours.')}>Take this case</button>}
                {mine && <button className="btn btn--quiet btn--sm" disabled={busy} onClick={() => act(() => assignCase(id, null), 'Case released.')}>Release</button>}
              </div>
            )}
          </div>
        </div>
        <p className="muted">Applying needs at least one job the customer has approved. The server checks this.</p>
      </section>

      <section className="panel">
        <h2>What the customer asked for</h2>
        <dl className="kvs">
          <div className="kv"><dt>Role wanted</dt><dd>{profile.targetRole || '—'}</dd></div>
          <div className="kv"><dt>Qualification</dt><dd>{profile.qualification || '—'}</dd></div>
          <div className="kv"><dt>Experience</dt><dd>{profile.experience || '—'}</dd></div>
          <div className="kv"><dt>Skills</dt><dd>{profile.skills?.join(', ') || '—'}</dd></div>
          <div className="kv"><dt>Expected salary</dt><dd>{profile.expectedSalary || '—'}</dd></div>
          <div className="kv"><dt>Preferred location</dt><dd>{profile.preferredLocation || '—'}</dd></div>
          <div className="kv"><dt>Other wishes</dt><dd>{profile.otherPreferences || '—'}</dd></div>
        </dl>
        {c.resume ? (
          <button className="btn btn--quiet btn--sm" disabled={busy} onClick={() => act(() => downloadResume(id))}>
            Download resume{c.resume.sizeBytes ? ` (${Math.max(1, Math.round(c.resume.sizeBytes / 1024))} KB)` : ''}
          </button>
        ) : (
          <p className="muted">The resume is not available.</p>
        )}
      </section>

      <section className="panel">
        <h2>Resume review</h2>
        {c.resumeReview && <p className="muted">Last saved by {c.resumeReview.reviewedBy || 'someone'} on {dateTime(c.resumeReview.reviewedAt)}.</p>}
        <div className="field">
          <label htmlFor="review">Notes on the customer's resume</label>
          <textarea id="review" rows={5} value={review} onChange={(e) => setReview(e.target.value)} />
        </div>
        <button className="btn btn--sm" disabled={busy || review.trim().length < 2} onClick={() => act(() => saveResumeReview(id, review), 'Review saved.')}>Save review</button>
      </section>

      <section className="panel">
        <h2>Jobs</h2>
        <p className="muted">A new job waits for the customer's decision in their account. Mark it applied only after they approve it.</p>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Job</th><th>Eligibility</th><th>Customer decision</th><th>Application</th><th /></tr>
            </thead>
            <tbody>
              {c.applications.map((a) => {
                const approved = a.customerApprovalStatus === 'APPROVED'
                return (
                  <tr key={a.id}>
                    <td>
                      <strong>{a.jobTitle}</strong> at {a.company}
                      {a.location && <div className="muted">{a.location}</div>}
                      {a.jobUrl && <div><a href={a.jobUrl} target="_blank" rel="noopener noreferrer">Job link</a></div>}
                    </td>
                    <td>
                      <select aria-label={`Eligibility for ${a.jobTitle}`} value={a.eligibilityStatus} disabled={busy}
                        onChange={(e) => act(() => updateJob(id, a.id, { eligibilityStatus: e.target.value }), 'Job updated.')}>
                        {ELIGIBILITY.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
                      </select>
                    </td>
                    <td>
                      <Badge status={a.customerApprovalStatus} />
                      {a.customerApprovedAt && <div className="muted">{dateTime(a.customerApprovedAt)}</div>}
                    </td>
                    <td>
                      <select aria-label={`Application status for ${a.jobTitle}`} value={a.applicationStatus} disabled={busy}
                        onChange={(e) => act(() => updateJob(id, a.id, { applicationStatus: e.target.value }), 'Job updated.')}>
                        {APPLICATION_STATUSES.map(([value, text]) => (
                          <option key={value} value={value} disabled={!approved && !['NOT_APPLIED', 'WITHDRAWN'].includes(value)}>{text}</option>
                        ))}
                      </select>
                      {!approved && <div className="muted">Needs the customer's approval first.</div>}
                      {a.appliedAt && <div className="muted">Applied {dateTime(a.appliedAt)}</div>}
                    </td>
                    <td>
                      {a.applicationStatus === 'NOT_APPLIED' && (
                        <button className="btn btn--quiet btn--sm" disabled={busy}
                          onClick={() => window.confirm('Remove this job from the case?') && act(() => deleteJob(id, a.id), 'Job removed.')}>Remove</button>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          {c.applications.length === 0 && <p className="empty">No jobs yet.</p>}
        </div>

        {!closed && (
          <form className="jobform" onSubmit={(e) => { e.preventDefault(); act(() => addJob(id, Object.fromEntries(Object.entries(job).filter(([, v]) => v.trim()))), 'Job added. It now waits for the customer.', () => setJob(blankJob)) }}>
            <h3>Add a job</h3>
            <div className="toolbar">
              <div className="field"><label htmlFor="co">Company</label><input id="co" value={job.company} onChange={(e) => setJob({ ...job, company: e.target.value })} required /></div>
              <div className="field"><label htmlFor="jt">Job title</label><input id="jt" value={job.jobTitle} onChange={(e) => setJob({ ...job, jobTitle: e.target.value })} required /></div>
              <div className="field"><label htmlFor="loc">Location</label><input id="loc" value={job.location} onChange={(e) => setJob({ ...job, location: e.target.value })} /></div>
              <div className="field"><label htmlFor="url">Job link</label><input id="url" type="url" placeholder="https://" value={job.jobUrl} onChange={(e) => setJob({ ...job, jobUrl: e.target.value })} /></div>
            </div>
            <button className="btn btn--sm" type="submit" disabled={busy}>Add job</button>
          </form>
        )}
        {closed && <p className="muted">This case is closed. Reopen it to add jobs.</p>}
      </section>

      <div className="two">
        <section className="panel">
          <h2>Contact log</h2>
          <ul className="log">
            {c.contactLog.map((l, i) => (
              <li key={`${l.at}-${i}`}><strong>{label(CHANNELS, l.channel)}</strong> · {l.byAdmin || 'Someone'} · <span className="muted">{dateTime(l.at)}</span><br />{l.summary}</li>
            ))}
            {c.contactLog.length === 0 && <li className="muted">Nobody has contacted this customer yet.</li>}
          </ul>
          <form onSubmit={(e) => { e.preventDefault(); act(() => addContactLog(id, contact.channel, contact.summary), 'Contact saved.', () => setContact({ ...contact, summary: '' })) }}>
            <div className="toolbar">
              <div className="field">
                <label htmlFor="channel">How</label>
                <select id="channel" value={contact.channel} onChange={(e) => setContact({ ...contact, channel: e.target.value })}>
                  {CHANNELS.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
                </select>
              </div>
            </div>
            <div className="field">
              <label htmlFor="summary">What was said</label>
              <textarea id="summary" rows={3} value={contact.summary} onChange={(e) => setContact({ ...contact, summary: e.target.value })} required minLength={2} />
            </div>
            <button className="btn btn--sm" type="submit" disabled={busy}>Add to log</button>
          </form>
        </section>

        <section className="panel">
          <h2>Notes</h2>
          <ul className="log">
            {c.careerNotes.map((n, i) => (
              <li key={`${n.at}-${i}`}><span className="muted">{n.byAdmin || 'Someone'} · {dateTime(n.at)}</span><br />{n.note}</li>
            ))}
            {c.careerNotes.length === 0 && <li className="muted">No notes yet.</li>}
          </ul>
          <form onSubmit={(e) => { e.preventDefault(); act(() => addCaseNote(id, note), 'Note saved.', () => setNote('')) }}>
            <div className="field">
              <label htmlFor="note">New note</label>
              <textarea id="note" rows={3} value={note} onChange={(e) => setNote(e.target.value)} required minLength={2} />
            </div>
            <button className="btn btn--sm" type="submit" disabled={busy}>Save note</button>
          </form>
        </section>
      </div>
    </div>
  )
}
