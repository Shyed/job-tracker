import { mkdir, writeFile } from 'node:fs/promises'
import { build } from 'vite'
import react from '@vitejs/plugin-react'

// This entry imports the demo store only. Keep production configuration out of portable copies.
const outputs = await build({
  configFile: false,
  envFile: false,
  publicDir: false,
  plugins: [react()],
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  build: {
    write: false,
    lib: { entry: 'src/portable.tsx', formats: ['iife'], name: 'JobTrackerDemo' },
  },
})

const files = [outputs].flat().flatMap(result => result.output)
const js = files.find(f => f.type === 'chunk').code.replaceAll(/<\/script/gi, '<\\/script')
const css = files.find(f => f.fileName.endsWith('.css')).source
const html = [
  '<!doctype html><html lang="en"><head><meta charset="UTF-8">',
  '<meta name="viewport" content="width=device-width, initial-scale=1">',
  '<title>Job Tracker demo</title><style>', css, '</style></head>',
  '<body><div id="root"></div><script>', js, '</script></body></html>',
].join('')
await mkdir('dist', { recursive: true })
await writeFile('dist/demo.html', html)
console.log('Created dist/demo.html')
