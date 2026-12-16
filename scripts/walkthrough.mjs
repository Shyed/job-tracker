// Optional local capture of the offline Playwright workflow at presentation speed.
import { chromium, expect } from '@playwright/test'
import { env } from 'node:process'
import { setTimeout as pause } from 'node:timers/promises'

const browser = await chromium.launch({ channel: env.PLAYWRIGHT_CHANNEL || undefined })
const viewport = { width: 1168, height: 752 }
const context = await browser.newContext({
  viewport,
  offline: true,
  recordVideo: { dir: 'test-results/video', size: viewport },
})
const page = await context.newPage()
page.setDefaultTimeout(6000)

async function click(name) {
  const button = page.getByRole('button', { name, exact: true })
  await button.hover()
  await pause(600)
  await button.click()
}

try {
  await page.goto(new URL('../dist/demo.html', import.meta.url).href)
  await expect(page.getByRole('article')).toHaveCount(7)
  await pause(2300)
  await click('Applied 3')
  await pause(1400)
  const search = page.getByRole('searchbox')
  await search.pressSequentially('Northline', { delay: 135 })
  await expect(page.getByRole('article')).toHaveCount(1)
  await pause(1400)
  await click('Edit Northline Studio')
  await pause(1700)
  const status = page.getByRole('combobox', { name: 'Status' })
  await status.focus()
  await pause(500)
  await status.selectOption('Interview')
  await pause(1200)
  const interview = page.getByLabel('Interview date')
  const day = new Date()
  day.setDate(day.getDate() + 6)
  const date = day.toISOString().slice(0, 10)
  await interview.focus()
  await pause(600)
  await interview.fill(date)
  await pause(1200)
  const notes = page.getByLabel('Notes')
  await notes.focus()
  await notes.press('End')
  await pause(600)
  await notes.pressSequentially(' Bring portfolio for the interview.', { delay: 105 })
  await pause(1500)
  await click('Save changes')
  const row = page.getByRole('article').filter({ hasText: 'Northline Studio' })
  await expect(row).toContainText('Bring portfolio')
  await expect(row.locator('time')).toHaveAttribute('datetime', date)
  await pause(2400)
  await click('Interview 3')
  await pause(2200)
  await search.pressSequentially('portfolio', { delay: 110 })
  await expect(page.getByRole('article')).toHaveCount(1)
  await pause(2200)
  await search.clear()
  await click('All 7')
  await pause(1900)
  await context.close()
  await page.video().saveAs('docs/walkthrough.webm')
} finally {
  await browser.close()
}
