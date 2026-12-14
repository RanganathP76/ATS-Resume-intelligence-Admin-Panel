import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="panel">
      <h1>Page not found</h1>
      <p><Link to="/orders">Go to orders</Link></p>
    </div>
  )
}
