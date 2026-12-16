import { createClient } from '@supabase/supabase-js'
import { expect, it } from 'vitest'
import type { ApplicationInput } from './applications'
import { createUserStore } from './supabase'

const role: ApplicationInput = {
  company: 'Pineglass Lab', job_title: 'Web Developer', status: 'Interview',
  interview_date: '2030-01-20', notes: null, job_link: null,
}

// The real query builder sends requests to an in-memory stub. No service is contacted.
it('restricts list, edit and delete queries to the active user and sets ownership on create', async () => {
  const requests: Request[] = []
  const db = createClient('https://example.invalid', 'test-only', {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: {
      fetch: async (input, init) => {
        const request = new Request(input, init)
        requests.push(request)
        return Response.json(request.method === 'GET' ? [] : { ...role, id: 'job-1' })
      },
    },
  })

  const first = createUserStore(db, 'sample-a')
  const second = createUserStore(db, 'sample-b')
  await first.list()
  await second.save(role)
  await second.save(role, 'job-1')
  await first.remove('job-2')

  const filters = requests.map(request => new URL(request.url).searchParams)
  expect(requests.map(request => request.method)).toEqual(['GET', 'POST', 'PATCH', 'DELETE'])
  expect(filters[0].get('user_id')).toBe('eq.sample-a')
  expect(await requests[1].json()).toEqual({ ...role, user_id: 'sample-b' })
  expect(filters[2].get('user_id')).toBe('eq.sample-b')
  expect(filters[2].get('id')).toBe('eq.job-1')
  expect(filters[3].get('user_id')).toBe('eq.sample-a')
  expect(filters[3].get('id')).toBe('eq.job-2')
})
