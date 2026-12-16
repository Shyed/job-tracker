import { useEffect, useState } from 'react'
import { ArrowUpRight, CalendarDays, LogOut, Pencil, Plus, RotateCcw, Search } from 'lucide-react'
import { filterApplications, postingUrl, statusCounts, statuses } from './applications'
import type { Application, ApplicationStore, Filter } from './applications'
import { resetDemo } from './demo'
import { Editor } from './Editor'
import { Brand } from './Brand'

interface Props {
  store: ApplicationStore
  canExit?: boolean
  account?: { email?: string, signOut: () => Promise<void> }
}

const filters: Filter[] = ['All', ...statuses]

function formatDate(date: string) {
  // HTML date inputs store calendar dates without a time zone.
  const value = new Date(date.length === 10 ? date + 'T00:00:00' : date)
  return value.toLocaleDateString('en-US', {
    month: 'short', day: 'numeric',
    year: value.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined,
  })
}

export function Dashboard({ store, account, canExit }: Props) {
  const [rows, setRows] = useState<Application[] | null>(null)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<Filter>('All')
  const [editing, setEditing] = useState<Application | null | undefined>()
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    store.list()
      .then(data => { if (active) setRows(data) })
      .catch(() => { if (active) setError('Could not load your applications. Reload this page to try again.') })
    return () => { active = false }
  }, [store])

  function clearFilters() {
    setSearch('')
    setFilter('All')
  }

  function saved(row: Application) {
    setRows(current => editing
      ? current!.map(item => item.id === row.id ? row : item)
      : [row, ...current!])
    if (!filterApplications([row], search, filter).length) clearFilters()
    setMessage(row.company + (editing ? ' updated.' : ' added.'))
    setEditing(undefined)
  }

  function removed(id: Application['id']) {
    setRows(current => current!.filter(item => item.id !== id))
    setMessage('Application deleted.')
    setEditing(undefined)
  }

  const counts = statusCounts(rows ?? [])
  const items = filterApplications(rows ?? [], search, filter)

  return (
    <div className="shell">
      <header className="topbar">
        <Brand />
        {account ? (
          <div className="tools">
            <span className="email">{account.email}</span>
            <button onClick={() => account.signOut().catch(() => setError('Sign out failed. Try again.'))}>
              <LogOut size={15} />Sign out
            </button>
          </div>
        ) : (
          <div className="tools">
            <span className="demo-tag">Demo</span>
            <button title="Reset demo" onClick={() => {
              if (window.confirm('Reset your demo changes and restore the sample applications?')) resetDemo()
            }}><RotateCcw size={15} />Reset</button>
            {canExit && <a className="button" href="./">Exit demo</a>}
          </div>
        )}
      </header>
      <main>
        <div className="line heading">
          <div>
            <h1>Applications</h1>
            {!account && <p>Sample data · Changes stay in this tab.</p>}
          </div>
          <button disabled={!rows} className="primary add" onClick={() => setEditing(null)}>
            <Plus size={18} /><span>Add<span className="wide"> application</span></span>
          </button>
        </div>
        {error && <p role="alert">{error}</p>}
        {!rows && !error && <p role="status">Loading applications…</p>}
        {rows && <>
          <section aria-label="Filter by status" className="filters">
            {filters.map(value => (
              <button key={value} className={value} aria-pressed={filter === value} onClick={() => setFilter(value)}>
                <span className="filter-name"><i />{value}</span>
                <span className="count">{counts[value]}</span>
              </button>
            ))}
          </section>
          <div className="line toolbar">
            <label className="search">
              <Search size={17} />
              <input type="search" value={search} aria-label="Search applications" autoComplete="off"
                placeholder="Search company, role or notes" onChange={event => setSearch(event.target.value)} />
            </label>
            <span className="results" aria-live="polite">
              {items.length} {items.length === 1 ? 'result' : 'results'}
            </span>
          </div>
          <div className="application-list">
            <div className="grid labels" aria-hidden="true">
              <span>Company &amp; role</span><span>Status</span><span>Interview</span><span>Notes</span>
            </div>
            {items.map(row => {
              const link = postingUrl(row.job_link)
              return (
                <article key={row.id} className="grid">
                  <div className="identity">
                    <span className="tile" aria-hidden="true">{row.company.charAt(0).toUpperCase()}</span>
                    <div>
                      <h2>{link
                        ? <a href={link} target="_blank" rel="noreferrer">{row.company} <ArrowUpRight size={14} /></a>
                        : row.company}
                      </h2>
                      <p>{row.job_title}</p>
                    </div>
                  </div>
                  <span className={'pill ' + row.status}><i />{row.status}</span>
                  <div className="date">
                    {row.interview_date
                      ? <><CalendarDays size={15} /><time dateTime={row.interview_date}>{formatDate(row.interview_date)}</time></>
                      : <span className="wide">—</span>}
                  </div>
                  <p className="notes">{row.notes || '—'}</p>
                  <button className="icon edit" aria-label={'Edit ' + row.company} title="Edit application"
                    onClick={() => setEditing(row)}><Pencil size={16} /></button>
                </article>
              )
            })}
            {!items.length && (
              <div className="center">
                <h2>{rows.length ? 'No matches' : 'Add your first application'}</h2>
                {(search || filter !== 'All') && <button onClick={clearFilters}>Clear filters</button>}
              </div>
            )}
          </div>
          <p className="feedback" role="status">{message}</p>
        </>}
        {editing !== undefined && <Editor row={editing} store={store} close={() => setEditing(undefined)}
          onSave={saved} onRemove={removed} />}
      </main>
    </div>
  )
}
