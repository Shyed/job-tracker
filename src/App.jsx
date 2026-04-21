import { useEffect, useState } from 'react'
import './App.css'
import { supabase } from './supabaseClient'

// Main App component for Job Tracker
function App() {

  // State for user session and applications data
  const [session, setSession] = useState(null)
  const [applications, setApplications] = useState([])
  const [statusMessage, setStatusMessage] = useState('')

  // Auth input fields
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  // Form fields for new job application 
  const [company, setCompany] = useState('')
  const [jobTitle, setJobTitle] = useState('')
  const [notes, setNotes] = useState('')
  const [interviewDate, setInterviewDate] = useState('')
  const [jobLink, setJobLink] = useState('')

  // Check for existing session and listen for auth changes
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

  // Fetch application when user logs in
  useEffect(() => {
    if (session) {
      fetchApplications()
    } else {
      setApplications([])
    }
  }, [session])

  // Get applications from Supabase DB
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

  // Login user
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

  // Sign up user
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

  // Logout user
  async function handleLogout() {
    await supabase.auth.signOut()
    setStatusMessage('')
  }

  // Add new job application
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

    // Reset form after submission
    setCompany('')
    setJobTitle('')
    setNotes('')
    setInterviewDate('')
    setJobLink('')
    setStatusMessage('Application added successfully.')
    fetchApplications()
  }

  // Update application status 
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

  // Delete application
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

  // If user is NOT logged in, show login/signup UI
  if (!session) {
    return (
      <div className="page">
        {/* Header with app branding */}
        <header className="site-header">
          <div className="logo-area">
            <img src="/logo.png" alt="Company Logo" className="logo-image" />
            <div>
              <h1 className="brand-name">Job Tracker</h1>
              <p className="brand-tagline">Track applications in one place</p>
            </div>
          </div>
        </header>

        {/* Main layout (info panel + auth form) */}
        <main className="auth-layout">

          {/* Left side info section */}
          <section className="info-panel">
            <h2>Stay organized during your job search</h2>
            <p>
              Keep all of your applications, interview dates, job links, and notes in one
              place. Update each application as it moves from applied to interview, offer,
              or rejected.
            </p>

            {/* Feature highlights */}
            <div className="info-list">
              <div className="info-item">Save job applications quickly</div>
              <div className="info-item">Track interview dates and notes</div>
              <div className="info-item">Update status anytime</div>
            </div>
          </section>

          {/* Right side login/signup form */}
          <section className="auth-card">
            <h2>Login</h2>

            {/* Email input */}
            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            {/* Password input */}
            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {/* Login + Signup buttons */}
            <div className="auth-actions">
              <button onClick={handleLogin} className="primary-btn">
                Login
              </button>
              <button onClick={handleSignup} className="secondary-btn">
                Sign Up
              </button>
            </div>

            {/* Show error/sucess messages */}
            {statusMessage && <p className="status-message">{statusMessage}</p>}
          </section>
        </main>

        {/* Footer */}
        <footer className="site-footer">
          <p>© 2026 Job Tracker. Keep your application process organized.</p>
        </footer>
      </div>
    )
  }

  // Logged-in dashboard view
  return (
    <div className="page">

      {/* Header with logout */}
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

        {/* Logged-in user info */}
        <section className="welcome-bar">
          <p>Logged in as {session.user.email}</p>
        </section>

        {/* Global status message */}
        {statusMessage && <div className="status-banner">{statusMessage}</div>}

        {/* Main dashboard layout (form + list) */}
        <div className="content-grid">

          {/* Add new application form */}
          <section className="panel">
            <h2>Add Application</h2>
            <form onSubmit={handleSubmit} className="application-form">
              
              {/* Form fields */}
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

          {/* Application list */}
          <section className="panel">
            <div className="applications-header">
              <h2>Applications</h2>
              <span className="application-count">{applications.length}</span>
            </div>

            {/* Shot empty state OR list */}
            {applications.length === 0 ? (
              <div className="empty-state">
                <p>No applications yet.</p>
                <span>Add your first application to get started.</span>
              </div>
            ) : (
              <div className="applications-list">
                {/* Loop through applications */}
                {applications.map((app) => (
                  <div key={app.id} className="application-card">

                    {/* Top section (company + status) */}
                    <div className="application-top">
                      <div>
                        <h3>{app.company}</h3>
                        <p className="job-title">{app.job_title}</p>
                      </div>

                      {/* Status dropdown */}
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

                    {/* Optional details */}
                    <div className="application-details">
                      {/* Conditionally show fields if they exist */}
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

                    {/* Delete action */}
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

      {/* Footer */}
      <footer className="site-footer">
        <p>© 2026 Job Tracker. Keep your application process organized.</p>
      </footer>
    </div>
  )
}

export default App
