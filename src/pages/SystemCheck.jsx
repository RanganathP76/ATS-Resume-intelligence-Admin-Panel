import { getSystemStatus } from '../api/admin.js'
import useList from '../lib/useList.js'

const fetchStatus = () => getSystemStatus()

// Read-only. It shows whether each secret and setting exists on the server, never the value itself.
// Secrets are changed in the backend's .env file (or the host's environment settings), not here.
export default function SystemCheck() {
  const { loading, error, data, reload } = useList(fetchStatus, {})

  return (
    <div className="stack">
      <h1>System check</h1>
      <p className="muted">
        This shows whether the keys and secrets are in place on the server. It never shows their values. To change one, edit the
        backend&apos;s environment settings and restart it.
      </p>
      <div>
        <button className="btn btn--quiet btn--sm" onClick={reload} disabled={loading}>
          {loading ? 'Checking…' : 'Check again'}
        </button>
      </div>
      {error && <p className="notice notice--error" role="alert">{error}</p>}
      {data && (
        <>
          <p className={`notice ${data.readyForLaunch ? 'notice--ok' : 'notice--error'}`} role="status">
            {data.readyForLaunch
              ? 'Ready for launch: real payments, real sign-in and production mode are all on.'
              : 'Not ready for launch yet. See the list below.'}
          </p>
          {data.usingMock && (
            <p className="notice" role="status">
              A temporary stand-in is still on (payment: {data.modes.payment}, sign-in: {data.modes.auth}). That is fine for testing,
              not for real customers.
            </p>
          )}
          {data.problems.length > 0 && (
            <section className="panel">
              <h2>What to fix</h2>
              <ul>
                {data.problems.map((problem) => (
                  <li key={problem}>{problem}</li>
                ))}
              </ul>
            </section>
          )}
          <section className="panel">
            <h2>Settings on the server</h2>
            <p className="muted">Environment: {data.environment}</p>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Setting</th><th>In place</th><th>Needed</th></tr>
                </thead>
                <tbody>
                  {data.checks.map((check) => (
                    <tr key={check.id}>
                      <td>{check.label}</td>
                      <td>{check.ok ? 'Yes' : 'No'}</td>
                      <td>{check.required ? 'Yes' : 'Optional'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  )
}
