// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Dashboard } from './Dashboard'
import { createDemoStore } from './demo'
import { postingUrl } from './applications'

beforeEach(() => {
  sessionStorage.clear()
  // jsdom does not yet implement HTMLDialogElement.showModal().
  HTMLDialogElement.prototype.showModal = function () { this.open = true }
  HTMLDialogElement.prototype.close = function () { this.open = false }
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

async function dashboard() {
  const store = createDemoStore()
  const user = userEvent.setup()
  render(<Dashboard store={store} />)
  await screen.findByText('Northline Studio')
  return { store, user }
}

describe('application workflow', () => {
  it('saves interview details for an existing application across a demo reload', async () => {
    const { user } = await dashboard()
    await user.click(screen.getByRole('button', { name: 'Edit Northline Studio' }))
    await user.selectOptions(screen.getByLabelText('Status'), 'Interview')
    fireEvent.change(screen.getByLabelText('Interview date'), { target: { value: '2030-04-20' } })
    await user.clear(screen.getByLabelText('Notes'))
    await user.type(screen.getByLabelText('Notes'), 'Bring portfolio')
    await user.click(screen.getByRole('button', { name: 'Save changes' }))
    expect(await screen.findByText('Bring portfolio')).toBeTruthy()
    const records = await createDemoStore().list()
    const matching = records.filter(row => row.company === 'Northline Studio')
    expect(matching).toHaveLength(1)
    expect(matching[0]).toMatchObject({ status: 'Interview', interview_date: '2030-04-20', notes: 'Bring portfolio' })
    expect(screen.getByRole('button', { name: 'Interview 3' })).toBeTruthy()
  })

  it('keeps the draft on a failed save and discards changes on cancel', async () => {
    const { store, user } = await dashboard()
    vi.spyOn(store, 'save').mockRejectedValueOnce(new Error('Save failed'))
    await user.click(screen.getByRole('button', { name: 'Edit Northline Studio' }))
    await user.type(screen.getByLabelText('Notes'), ' New draft')
    await user.click(screen.getByRole('button', { name: 'Save changes' }))
    expect((await screen.findByRole('alert')).textContent).toBe('Save failed')
    expect(screen.getByDisplayValue(/New draft/)).toBeTruthy()
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.getByText('Referred by a classmate.')).toBeTruthy()
  })

  it('combines search with a status filter and clears both together', async () => {
    const { user } = await dashboard()
    await user.type(screen.getByRole('searchbox'), '  API ')
    expect(screen.getAllByRole('article')).toHaveLength(1)
    expect(screen.getByText('Orbit Harbor')).toBeTruthy()
    await user.click(screen.getByRole('button', { name: 'Applied 3' }))
    expect(screen.getByText('No matches')).toBeTruthy()
    await user.click(screen.getByRole('button', { name: 'Clear filters' }))
    expect(screen.getAllByRole('article')).toHaveLength(7)
  })

  it('creates an application, rejects whitespace, and requires confirmation before deletion', async () => {
    const { user } = await dashboard()
    await user.click(screen.getByRole('button', { name: 'Add application' }))
    const dialog = within(screen.getByRole('dialog'))
    await user.type(dialog.getByLabelText('Company'), '   ')
    await user.type(dialog.getByLabelText('Job title'), 'Analyst')
    await user.click(dialog.getByRole('button', { name: 'Add application' }))
    expect(dialog.getByRole('alert')).toBeTruthy()
    await user.type(dialog.getByLabelText('Company'), 'Sunrise')
    await user.click(dialog.getByRole('button', { name: 'Add application' }))
    await user.click(screen.getByRole('button', { name: 'Edit Sunrise' }))
    vi.spyOn(window, 'confirm').mockReturnValueOnce(false).mockReturnValueOnce(true)
    await user.click(screen.getByRole('button', { name: 'Delete' }))
    expect(screen.getByRole('dialog')).toBeTruthy()
    await user.click(screen.getByRole('button', { name: 'Delete' }))
    expect(screen.queryByText('Sunrise')).toBeNull()
    expect(await createDemoStore().list()).toHaveLength(7)
  })

  it('only accepts web links for a posting', () => {
    expect(postingUrl('https://example.com/role')).toBe('https://example.com/role')
    expect(postingUrl('file:///notes')).toBeNull()
    expect(postingUrl('not a URL')).toBeNull()
  })
})
