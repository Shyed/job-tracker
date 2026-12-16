import { defineConfig } from '@playwright/test'
import { env } from 'node:process'

export default defineConfig({
  testDir: './e2e',
  use: {
    browserName: 'chromium',
    channel: env.PLAYWRIGHT_CHANNEL || undefined,
    viewport: { width: 1320, height: 930 },
  },
})
