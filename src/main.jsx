// Import React StrictMode for highlighting potential issues
import { StrictMode } from 'react'
// Import function to create React root (React 18+)
import { createRoot } from 'react-dom/client'  
// Import global styles
import './index.css'
// Imnport main App component
import App from './App.jsx'

// Render App component into the root in index.html
createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* Main application component*/}
    <App />
  </StrictMode>,
)
