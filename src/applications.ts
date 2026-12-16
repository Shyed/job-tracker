export const statuses = ['Applied', 'Interview', 'Offer', 'Rejected'] as const
export type Status = typeof statuses[number]
export type Filter = Status | 'All'

export interface ApplicationInput {
  company: string
  job_title: string
  status: Status
  interview_date: string | null
  job_link: string | null
  notes: string | null
}

export interface Application extends ApplicationInput {
  id: string | number
  created_at: string
}

export interface ApplicationStore {
  list(): Promise<Application[]>
  save(input: ApplicationInput, id?: Application['id']): Promise<Application>
  remove(id: Application['id']): Promise<void>
}

export function postingUrl(value: string | null) {
  if (!value) return null
  try {
    const url = new URL(value)
    return ['http:', 'https:'].includes(url.protocol) ? url.href : null
  } catch {
    return null
  }
}

export function readApplication(form: FormData): ApplicationInput {
  const field = (name: string) => String(form.get(name) ?? '').trim()
  const company = field('company')
  const title = field('job_title')
  const status = field('status') as Status
  const url = field('job_link')
  if (!company || !title) throw new Error('Enter both a company and a job title.')
  if (!statuses.includes(status)) throw new Error('Choose an application status.')
  if (url && !postingUrl(url)) throw new Error('Use a link that begins with https:// or http://.')
  return {
    company,
    job_title: title,
    status,
    interview_date: field('interview_date') || null,
    job_link: postingUrl(url),
    notes: field('notes') || null,
  }
}

export function filterApplications(rows: Application[], search: string, filter: Filter) {
  const term = search.trim().toLowerCase()
  return rows.filter(row => (filter === 'All' || row.status === filter)
    && [row.company, row.job_title, row.notes].some(field => field?.toLowerCase().includes(term)))
}

export function statusCounts(rows: Application[]) {
  const counts: Record<Filter, number> = { All: rows.length, Applied: 0, Interview: 0, Offer: 0, Rejected: 0 }
  for (const row of rows) counts[row.status]++
  return counts
}
