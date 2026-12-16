import { expect, test } from '@playwright/test'
import { env } from 'node:process'

const demo = new URL('../dist/demo.html', import.meta.url).href

test('offline demo keeps interview details on reload', async ({ page }) => {
  const requests = []
  page.on('request', request => { if (request.url().startsWith('http')) requests.push(request.url()) })
  await page.context().setOffline(true)
  await page.goto(demo)
  await expect(page.getByRole('article')).toHaveCount(7)
  if (env.CAPTURE_DASHBOARD) {
    await page.screenshot({ path: 'docs/dashboard.png', fullPage: true })
  }

  await page.getByRole('button', { name: 'Edit Northline Studio' }).click()
  await page.getByRole('combobox', { name: 'Status' }).selectOption('Interview')
  await page.getByLabel('Interview date').fill('2030-04-20')
  await page.getByLabel('Notes').fill('Bring portfolio')
  await page.getByRole('button', { name: 'Save changes' }).click()
  await page.reload()
  const row = page.getByRole('article').filter({ hasText: 'Northline Studio' })
  await expect(row).toContainText('Bring portfolio')
  await expect(row).toContainText('Interview')
  await expect(row.locator('time')).toHaveAttribute('datetime', '2030-04-20')
  await expect(page.getByRole('article')).toHaveCount(7)
  expect(requests).toEqual([])
})

test('small screen keeps search, filters and editor in view', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 })
  await page.goto(demo)
  await page.getByRole('button', { name: 'Applied 3' }).click()
  await page.getByRole('searchbox').fill('studio')
  await expect(page.getByRole('article')).toHaveCount(1)
  await page.getByRole('button', { name: 'Edit Northline Studio' }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
  await page.getByRole('button', { name: 'Cancel' }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
})
