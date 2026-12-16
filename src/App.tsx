import { lazy, Suspense } from 'react'
import { Dashboard } from './Dashboard'
import { createDemoStore } from './demo'

// Only load the account client when credentials are configured and the demo is closed.
const Account = lazy(() => import('./Account'))
const configured = Boolean(import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY)
const demo = !configured || new URLSearchParams(location.search).get('demo') === '1'
const demoStore = demo ? createDemoStore() : null

export function App() {
  if (demoStore) return <Dashboard store={demoStore} canExit={configured} />
  return (
    <Suspense fallback={<p role="status">Loading Job Tracker…</p>}>
      <Account />
    </Suspense>
  )
}
