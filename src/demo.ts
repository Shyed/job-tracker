import type { Application, ApplicationStore, Status } from './applications'

const key = 'job-tracker.demo.v1'

// Relative dates keep the example useful throughout the year.
function day(offset: number) {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  return date
}

function interviewDate(offset: number) {
  const date = day(offset)
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset())
  return date.toISOString().slice(0, 10)
}

function sampleApplications(): Application[] {
  const examples: [string, string, Status, number | null, string][] = [
    ['Cobalt Grove', 'Full-stack Developer', 'Interview', 2, 'Prepare a short walkthrough of the dashboard.'],
    ['Northline Studio', 'Frontend Engineer', 'Applied', null, 'Referred by a classmate.'],
    ['Fern & Finch', 'Software Engineer', 'Offer', null, 'Review the offer with the recruiter on Friday.'],
    ['Orbit Harbor', 'Backend Developer', 'Interview', 5, 'Technical interview with the API team.'],
    ['Maple Circuit', 'Platform Engineer', 'Applied', null, 'Submitted a code sample.'],
    ['Pineglass Lab', 'Web Developer', 'Rejected', null, 'Ask for feedback on the take-home exercise.'],
    ['Bright Arch', 'Junior Developer', 'Applied', null, 'Follow up next week.'],
  ]
  return examples.map(([company, job_title, status, offset, notes], i) => ({
    id: 'example-' + i, company, job_title, status, notes,
    created_at: day(-1 - i * 3).toISOString(),
    interview_date: offset === null ? null : interviewDate(offset),
    job_link: null,
  }))
}

// Session storage belongs to this demo tab, completely separate from signed-in data.
export function createDemoStore(): ApplicationStore {
  let records = sampleApplications()
  try {
    const saved = sessionStorage.getItem(key)
    if (saved && Array.isArray(JSON.parse(saved))) records = JSON.parse(saved)
  } catch {
    // Browsers with storage disabled can still use the in-memory demo.
  }

  function persist(next: Application[]) {
    records = next
    try {
      sessionStorage.setItem(key, JSON.stringify(records))
    } catch {
      // Keep edits in memory if storage is unavailable.
    }
  }

  return {
    async list() { return records },
    async save(input, id) {
      if (id === undefined) {
        const row = { ...input, id: crypto.randomUUID(), created_at: new Date().toISOString() }
        persist([row, ...records])
        return row
      }
      const existing = records.find(row => row.id === id)
      if (!existing) throw new Error('This application no longer exists.')
      const updated = { ...existing, ...input }
      persist(records.map(row => row.id === id ? updated : row))
      return updated
    },
    async remove(id) { persist(records.filter(row => row.id !== id)) },
  }
}

export function resetDemo() {
  try {
    sessionStorage.removeItem(key)
  } catch {
    // Reloading alone resets in-memory data.
  }
  window.location.reload()
}
