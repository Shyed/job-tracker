import { createRoot } from 'react-dom/client'
import '@fontsource-variable/manrope'
import './index.css'
import './App.css'
import { Dashboard } from './Dashboard'
import { createDemoStore } from './demo'

createRoot(document.getElementById('root')!).render(<Dashboard store={createDemoStore()} />)
