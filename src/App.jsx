import { useEffect, useState } from 'react'
import './App.css'
import { supabase } from './supabaseClient'

function App() {
  const [session, setSession] = useState(null)
  const [applications, setApplications] = useState([])
  const [statusMessage, setStatusMessage] = useState('')

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const [company, setCompany] = useState('')
  const [jobTitle, setJobTitle] = useState('')
  const [notes, setNotes] = useState('')
  const [interviewDate, setInterviewDate] = useState('')
  const [jobLink, setJobLink] = useState('')

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession)
    })

    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (session) {
      fetchApplications()
    } else {
      setApplications([])
    }
  }, [session])

  async function fetchApplications() {
    if (!session) return

    const { data, error } = await supabase
      .from('applications')
      .select('*')
      .eq('user_id', session.user.id)
      .order('created_at', { ascending: false })

    if (error) {
      setStatusMessage(`Error loading applications: ${error.message}`)
    } else {
      setApplications(data || [])
      setStatusMessage('')
    }
  }

  async function handleLogin() {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      setStatusMessage(error.message)
    } else {
      setStatusMessage('')
    }
  }

  async function handleSignup() {
    const { error } = await supabase.auth.signUp({
      email,
      password,
    })

    if (error) {
      setStatusMessage(error.message)
    } else {
      setStatusMessage('Sign up successful. Check your email if confirmation is required.')
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut()
    setStatusMessage('')
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (!company.trim() || !jobTitle.trim()) {
      setStatusMessage('Please enter both company and job title.')
      return
    }

    const { error } = await supabase.from('applications').insert([
      {
        user_id: session.user.id,
        company: company.trim(),
        job_title: jobTitle.trim(),
        status: 'Applied',
        notes: notes.trim() || null,
        interview_date: interviewDate || null,
        job_link: jobLink.trim() || null,
      },
    ])

    if (error) {
      setStatusMessage(`Error adding application: ${error.message}`)
      return
    }

    setCompany('')
    setJobTitle('')
    setNotes('')
    setInterviewDate('')
    setJobLink('')
    setStatusMessage('Application added successfully.')
    fetchApplications()
  }

  async function updateApplicationStatus(id, newStatus) {
    const { error } = await supabase
      .from('applications')
      .update({ status: newStatus })
      .eq('id', id)
      .eq('user_id', session.user.id)

    if (error) {
      setStatusMessage(`Error updating status: ${error.message}`)
      return
    }

    setStatusMessage('Status updated successfully.')
    fetchApplications()
  }

  async function deleteApplication(id) {
    const { error } = await supabase
      .from('applications')
      .delete()
      .eq('id', id)
      .eq('user_id', session.user.id)

    if (error) {
      setStatusMessage(`Error deleting application: ${error.message}`)
      return
    }

    setStatusMessage('Application deleted successfully.')
    fetchApplications()
  }

  if (!session) {
    return (
      <div className="page">
        <header className="site-header">
          <div className="logo-area">
            <img src="/logo.png" alt="Company Logo" className="logo-image" />
            <div>
              <h1 className="brand-name">Job Tracker</h1>
              <p className="brand-tagline">Track applications in one place</p>
            </div>
          </div>
        </header>

        <main className="auth-layout">
          <section className="info-panel">
            <h2>Stay organized during your job search</h2>
            <p>
              Keep all of your applications, interview dates, job links, and notes in one
              place. Update each application as it moves from applied to interview, offer,
              or rejected.
            </p>

            <div className="info-list">
              <div className="info-item">Save job applications quickly</div>
              <div className="info-item">Track interview dates and notes</div>
              <div className="info-item">Update status anytime</div>
            </div>
          </section>

          <section className="auth-card">
            <h2>Login</h2>

            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <div className="auth-actions">
              <button onClick={handleLogin} className="primary-btn">
                Login
              </button>
              <button onClick={handleSignup} className="secondary-btn">
                Sign Up
              </button>
            </div>

            {statusMessage && <p className="status-message">{statusMessage}</p>}
          </section>
        </main>

        <footer className="site-footer">
          <p>© 2026 Job Tracker. Keep your application process organized.</p>
        </footer>
      </div>
    )
  }

  return (
    <div className="page">
      <header className="site-header">
        <div className="logo-area">
          <img src="/logo.png" alt="Company Logo" className="logo-image" />
          <div>
            <h1 className="brand-name">Job Tracker</h1>
            <p className="brand-tagline">Track applications in one place</p>
          </div>
        </div>

        <button onClick={handleLogout} className="secondary-btn">
          Logout
        </button>
      </header>

      <main className="dashboard">
        <section className="welcome-bar">
          <p>Logged in as {session.user.email}</p>
        </section>

        {statusMessage && <div className="status-banner">{statusMessage}</div>}

        <div className="content-grid">
          <section className="panel">
            <h2>Add Application</h2>

            <form onSubmit={handleSubmit} className="application-form">
              <div className="form-group">
                <label>Company</label>
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Ex. Google"
                />
              </div>

              <div className="form-group">
                <label>Job Title</label>
                <input
                  type="text"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  placeholder="Ex. Software Engineer Intern"
                />
              </div>

              <div className="form-group">
                <label>Interview Date</label>
                <input
                  type="date"
                  value={interviewDate}
                  onChange={(e) => setInterviewDate(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Job Link</label>
                <input
                  type="text"
                  value={jobLink}
                  onChange={(e) => setJobLink(e.target.value)}
                  placeholder="Paste the job posting link"
                />
              </div>

              <div className="form-group">
                <label>Notes</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows="5"
                  placeholder="Add notes here"
                />
              </div>

              <button type="submit" className="primary-btn full-width">
                Add Application
              </button>
            </form>
          </section>

          <section className="panel">
            <div className="applications-header">
              <h2>Applications</h2>
              <span className="application-count">{applications.length}</span>
            </div>

            {applications.length === 0 ? (
              <div className="empty-state">
                <p>No applications yet.</p>
                <span>Add your first application to get started.</span>
              </div>
            ) : (
              <div className="applications-list">
                {applications.map((app) => (
                  <div key={app.id} className="application-card">
                    <div className="application-top">
                      <div>
                        <h3>{app.company}</h3>
                        <p className="job-title">{app.job_title}</p>
                      </div>

                      <select
                        className="status-select"
                        value={app.status || 'Applied'}
                        onChange={(e) => updateApplicationStatus(app.id, e.target.value)}
                      >
                        <option value="Applied">Applied</option>
                        <option value="Interview">Interview</option>
                        <option value="Offer">Offer</option>
                        <option value="Rejected">Rejected</option>
                      </select>
                    </div>

                    <div className="application-details">
                      {app.interview_date && (
                        <p>
                          <strong>Interview Date:</strong> {app.interview_date}
                        </p>
                      )}

                      {app.job_link && (
                        <p>
                          <strong>Job Link:</strong>{' '}
                          <a href={app.job_link} target="_blank" rel="noreferrer">
                            Open Posting
                          </a>
                        </p>
                      )}

                      {app.notes && (
                        <p>
                          <strong>Notes:</strong> {app.notes}
                        </p>
                      )}
                    </div>

                    <div className="card-actions">
                      <button
                        onClick={() => deleteApplication(app.id)}
                        className="danger-btn"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>

      <footer className="site-footer">
        <p>© 2026 Job Tracker. Keep your application process organized.</p>
      </footer>
    </div>
  )
}

export default App