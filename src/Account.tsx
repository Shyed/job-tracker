import { useEffect, useMemo, useState, type FormEvent } from 'react'
import type { User } from '@supabase/supabase-js'
import { ArrowRight } from 'lucide-react'
import { Brand } from './Brand'
import { Dashboard } from './Dashboard'
import { client, createUserStore } from './supabase'

export default function Account() {
  const [user, setUser] = useState<User | null | undefined>(client ? undefined : null)
  const [signup, setSignup] = useState(false)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const id = user?.id
  const store = useMemo(() => id && client ? createUserStore(client, id) : null, [id])

  useEffect(() => {
    if (!client) return
    const { data } = client.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      if (session) setMessage('')
    })
    return () => data.subscription.unsubscribe()
  }, [])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!client || busy) return
    setMessage('')
    setBusy(true)
    const form = new FormData(event.currentTarget)
    const credentials = { email: String(form.get('email')).trim(), password: String(form.get('password')) }
    try {
      const result = signup
        ? await client.auth.signUp(credentials)
        : await client.auth.signInWithPassword(credentials)
      if (result.error) setMessage(result.error.message)
      else if (!result.data.session) setMessage('Check your email to confirm your account.')
    } catch {
      setMessage('Unable to connect. Check your connection and try again.')
    } finally {
      setBusy(false)
    }
  }

  async function signOut() {
    if (!client) return
    const { error } = await client.auth.signOut()
    if (error) throw error
    setSignup(false)
  }

  if (user === undefined) return <p className="center" role="status">Loading your account…</p>
  if (user && store) return <Dashboard key={user.id} store={store} account={{ email: user.email, signOut }} />

  return (
    <div className="shell">
      <header className="topbar"><Brand /></header>
      <main className="login">
        <section>
          <h1>Stay on top of your job search.</h1>
          <p>Track applications, prepare for interviews and keep your notes alongside each role.</p>
          <a className="button primary" href="?demo=1">Try demo <ArrowRight size={18} /></a>
          <p className="small">Explore with sample data. No account needed.</p>
        </section>
        {client && (
          <form onSubmit={submit} className="sheet">
            <h2>{signup ? 'Create an account' : 'Sign in'}</h2>
            <label>Email<input type="email" autoComplete="email" name="email" required /></label>
            <label>Password<input type="password" autoComplete={signup ? 'new-password' : 'current-password'} name="password" required /></label>
            {message && <p role="alert">{message}</p>}
            <button disabled={busy} className="primary">{busy ? 'Please wait…' : signup ? 'Sign up' : 'Sign in'}</button>
            <button type="button" disabled={busy} onClick={() => { setSignup(!signup); setMessage('') }}>
              {signup ? 'Sign in instead' : 'Create an account'}
            </button>
          </form>
        )}
      </main>
    </div>
  )
}
