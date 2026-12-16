import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Trash2, X } from 'lucide-react'
import { readApplication, statuses, type Application, type ApplicationStore } from './applications'

interface Props {
  store: ApplicationStore
  row: Application | null
  close: () => void
  onSave: (row: Application) => void
  onRemove: (id: Application['id']) => void
}

export function Editor({ store, row, close, onSave, onRemove }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    const element = dialog.current!
    element.showModal()
    return () => element.close()
  }, [])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    setError('')
    setBusy(true)
    try {
      const draft = readApplication(new FormData(event.currentTarget))
      onSave(await store.save(draft, row?.id))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  async function remove() {
    if (!row || busy || !window.confirm('Delete the application for ' + row.company + '?')) return
    setBusy(true)
    try {
      await store.remove(row.id)
      onRemove(row.id)
    } catch {
      setError('Unable to delete the application. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <dialog ref={dialog} aria-labelledby="editor-title"
      onCancel={event => { event.preventDefault(); if (!busy) close() }}>
      <form onSubmit={submit}>
        <div className="line">
          <h2 id="editor-title">{row ? 'Edit application' : 'Add application'}</h2>
          <button type="button" className="icon" aria-label="Close" onClick={close} disabled={busy}><X size={20} /></button>
        </div>
        <fieldset disabled={busy}>
          <label>Company<input required name="company" defaultValue={row?.company} /></label>
          <label>Job title<input required name="job_title" defaultValue={row?.job_title} /></label>
          <div className="pair">
            <label>Status
              <select name="status" defaultValue={row?.status ?? 'Applied'}>
                {statuses.map(status => <option key={status}>{status}</option>)}
              </select>
            </label>
            <label>Interview date<input type="date" name="interview_date" defaultValue={row?.interview_date ?? ''} /></label>
          </div>
          <label>Job link<input type="url" name="job_link" placeholder="https://" defaultValue={row?.job_link ?? ''} /></label>
          <label>Notes<textarea name="notes" rows={3} defaultValue={row?.notes ?? ''} /></label>
          {error && <p role="alert">{error}</p>}
          <div className="actions">
            {row && <button type="button" className="delete" onClick={remove}><Trash2 size={16} />Delete</button>}
            <button type="button" onClick={close}>Cancel</button>
            <button type="submit" className="primary">
              {busy ? 'Saving…' : row ? 'Save changes' : 'Add application'}
            </button>
          </div>
        </fieldset>
      </form>
    </dialog>
  )
}
