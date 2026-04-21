// Import Vite config helper
import { defineConfig } from 'vite'
// Import React plugin for Vite
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  // Enable React plugin (JSX support, fast refresh)
  plugins: [react()],
})
