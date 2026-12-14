export default function Pagination({ pagination, onPage }) {
  if (!pagination || pagination.pages <= 1) {
    return pagination ? <p className="muted">{pagination.total} in total</p> : null
  }
  return (
    <nav className="pager" aria-label="Pages">
      <button className="btn btn--quiet btn--sm" disabled={pagination.page <= 1} onClick={() => onPage(pagination.page - 1)}>
        Previous
      </button>
      <span>
        Page {pagination.page} of {pagination.pages} · {pagination.total} in total
      </span>
      <button className="btn btn--quiet btn--sm" disabled={pagination.page >= pagination.pages} onClick={() => onPage(pagination.page + 1)}>
        Next
      </button>
    </nav>
  )
}
