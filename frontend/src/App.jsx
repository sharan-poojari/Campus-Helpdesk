
import { useEffect, useState } from 'react'
import './App.css'

const API_URL = 'http://127.0.0.1:8001'

const errorText = (detail, fallback) =>
  Array.isArray(detail)
    ? detail.map((d) => d.msg).join(', ')
    : detail || fallback

function App() {
  const [activePage, setActivePage] = useState('Dashboard')
  const [statusFilter, setStatusFilter] = useState('All')
  const [categoryFilter, setCategoryFilter] = useState('All')

  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [submitting, setSubmitting] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')
  const [createError, setCreateError] = useState('')

  const [selectedTicket, setSelectedTicket] = useState(null)
  const [ticketHistory, setTicketHistory] = useState([])
  const [detailLoading, setDetailLoading] = useState(false)
  const [detailError, setDetailError] = useState('')

  // Status update states
  const [resolutionNote, setResolutionNote] = useState('')
  const [statusUpdating, setStatusUpdating] = useState(false)
  const [statusMessage, setStatusMessage] = useState('')
  const [statusError, setStatusError] = useState('')

  const menuItems = ['Dashboard', 'Create Ticket', 'All Tickets']

  const fetchTickets = async () => {
    try {
      setLoading(true)
      setError('')

      const params = new URLSearchParams()

      if (activePage === 'All Tickets' && statusFilter !== 'All') {
        params.append('status', statusFilter)
      }

      if (activePage === 'All Tickets' && categoryFilter !== 'All') {
        params.append('category', categoryFilter)
      }

      const response = await fetch(
        `${API_URL}/api/tickets?${params.toString()}`
      )

      if (!response.ok) {
        throw new Error('Failed to fetch tickets')
      }

      const data = await response.json()
      setTickets(data.tickets || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let ignore = false

    const loadTickets = async () => {
      try {
        const params = new URLSearchParams()

        if (activePage === 'All Tickets' && statusFilter !== 'All') {
          params.append('status', statusFilter)
        }

        if (activePage === 'All Tickets' && categoryFilter !== 'All') {
          params.append('category', categoryFilter)
        }

        const response = await fetch(
          `${API_URL}/api/tickets?${params.toString()}`
        )

        if (!response.ok) {
          throw new Error('Failed to fetch tickets')
        }

        const data = await response.json()

        if (!ignore) {
          setTickets(data.tickets || [])
          setError('')
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message)
        }
      } finally {
        if (!ignore) {
          setLoading(false)
        }
      }
    }

    loadTickets()

    return () => {
      ignore = true
    }
  }, [activePage, statusFilter, categoryFilter])

  const handleCreateTicket = async (e) => {
    e.preventDefault()

    setSubmitting(true)
    setCreateError('')
    setSuccessMessage('')

    const formData = new FormData(e.target)

    const ticketData = {
      title: formData.get('title').trim(),
      description: formData.get('description').trim(),
      category: formData.get('category'),
      requester_email: formData.get('requester_email').trim()
    }

    try {
      const response = await fetch(`${API_URL}/api/tickets`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(ticketData)
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(errorText(data.detail, 'Failed to create ticket'))
      }

      setSuccessMessage(
        `Ticket created successfully! Ticket ID: ${data.ticket.id}`
      )

      e.target.reset()
      await fetchTickets()

    } catch (err) {
      setCreateError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const openTicketDetails = async (ticketId) => {
    setSelectedTicket(null)
    setTicketHistory([])
    setDetailError('')
    setStatusError('')
    setStatusMessage('')
    setResolutionNote('')
    setDetailLoading(true)
    setActivePage('Ticket Details')

    try {
      const [ticketResponse, historyResponse] = await Promise.all([
        fetch(`${API_URL}/api/tickets/${ticketId}`),
        fetch(`${API_URL}/api/tickets/${ticketId}/history`)
      ])

      if (!ticketResponse.ok) {
        throw new Error('Failed to load ticket details')
      }

      if (!historyResponse.ok) {
        throw new Error('Failed to load ticket history')
      }

      const ticketData = await ticketResponse.json()
      const historyData = await historyResponse.json()

      setSelectedTicket(ticketData.ticket || ticketData)
      setTicketHistory(historyData.history || [])

    } catch (err) {
      setDetailError(err.message)
    } finally {
      setDetailLoading(false)
    }
  }

  // Update ticket status
  const handleStatusUpdate = async (newStatus) => {
    if (!selectedTicket) return

    if (newStatus === 'Resolved' && !resolutionNote.trim()) {
      setStatusError('Resolution note is required to resolve a ticket.')
      return
    }

    setStatusUpdating(true)
    setStatusError('')
    setStatusMessage('')

    try {
      const params = new URLSearchParams()
      params.append('status', newStatus)

      if (newStatus === 'Resolved') {
        params.append('resolution_note', resolutionNote.trim())
      }

      const response = await fetch(
        `${API_URL}/api/tickets/${selectedTicket.id}/status?${params.toString()}`,
        {
          method: 'PATCH'
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(errorText(data.detail, 'Failed to update ticket status'))
      }

      setStatusMessage('Ticket status updated successfully!')
      setResolutionNote('')

      await fetchTickets()
      await openTicketDetails(selectedTicket.id)

      // Restore success message after refreshing details
      setStatusMessage('Ticket status updated successfully!')

    } catch (err) {
      setStatusError(err.message)
    } finally {
      setStatusUpdating(false)
    }
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <h2>Campus Helpdesk</h2>
          <p>Student Support Portal</p>
        </div>

        <nav>
          {menuItems.map((item) => (
            <button
              key={item}
              className={activePage === item ? 'nav-item active' : 'nav-item'}
              onClick={() => setActivePage(item)}
            >
              {item}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          Campus IT Support
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <h2>{activePage}</h2>
            <p>Manage your campus support requests</p>
          </div>
          <span className="user-label">Student / Staff</span>
        </header>

        {activePage === 'Dashboard' && (
          <section className="content">
            <h2>Welcome to Campus Helpdesk</h2>
            <p className="subtitle">
              Report software issues and track your support tickets.
            </p>

            <div className="stats">
              <div className="stat-card">
                <p>Total Tickets</p>
                <h2>{tickets.length}</h2>
              </div>

              <div className="stat-card">
                <p>Open</p>
                <h2>{tickets.filter(t => t.status === 'Open').length}</h2>
              </div>

              <div className="stat-card">
                <p>In Progress</p>
                <h2>{tickets.filter(t => t.status === 'In Progress').length}</h2>
              </div>

              <div className="stat-card">
                <p>Resolved</p>
                <h2>{tickets.filter(t => t.status === 'Resolved').length}</h2>
              </div>
            </div>

            <div className="welcome-card">
              <h3>Need technical support?</h3>
              <p>
                Create a ticket to report a software issue to the campus
                IT support team.
              </p>
              <button onClick={() => setActivePage('Create Ticket')}>
                Create New Ticket
              </button>
            </div>
          </section>
        )}

        {activePage === 'Create Ticket' && (
          <section className="content">
            <h2>Create a Support Ticket</h2>
            <p className="subtitle">
              Provide the details of the issue you are facing.
            </p>

            {successMessage && (
              <p style={{ color: 'green' }}>{successMessage}</p>
            )}

            {createError && (
              <p style={{ color: 'red' }}>{createError}</p>
            )}

            <form className="ticket-form" onSubmit={handleCreateTicket}>
              <label>Ticket Title</label>
              <input
                type="text"
                name="title"
                placeholder="Enter issue title"
                required
                maxLength="140"
              />

              <label>Description</label>
              <textarea
                name="description"
                placeholder="Describe your issue..."
                rows="5"
                required
              />

              <label>Category</label>
              <select name="category" required defaultValue="">
                <option value="" disabled>Select category</option>
                <option value="Question">Question</option>
                <option value="Bug">Bug</option>
                <option value="Incident">Incident</option>
              </select>

              <label>Requester Email</label>
              <input
                type="email"
                name="requester_email"
                placeholder="your@email.com"
                required
              />

              <button type="submit" disabled={submitting}>
                {submitting ? 'Creating Ticket...' : 'Submit Ticket'}
              </button>
            </form>
          </section>
        )}

        {activePage === 'All Tickets' && (
          <section className="content">
            <h2>All Support Tickets</h2>
            <p className="subtitle">
              Browse and track submitted tickets.
            </p>

            <div className="filters">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="All">All Statuses</option>
                <option value="Open">Open</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </select>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="All">All Categories</option>
                <option value="Question">Question</option>
                <option value="Bug">Bug</option>
                <option value="Incident">Incident</option>
              </select>
            </div>

            {loading && <p>Loading tickets...</p>}
            {error && <p style={{ color: 'red' }}>{error}</p>}

            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Ticket ID</th>
                    <th>Title</th>
                    <th>Category</th>
                    <th>Requester</th>
                    <th>Status</th>
                    <th>Created</th>
                  </tr>
                </thead>

                <tbody>
                  {!loading && tickets.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="empty-state">
                        No tickets found.
                      </td>
                    </tr>
                  ) : (
                    tickets.map(ticket => (
                      <tr
                        key={ticket.id}
                        onClick={() => openTicketDetails(ticket.id)}
                        style={{ cursor: 'pointer' }}
                      >
                        <td>{ticket.id}</td>
                        <td>{ticket.title}</td>
                        <td>{ticket.category || '-'}</td>
                        <td>{ticket.requester_email}</td>
                        <td>{ticket.status}</td>
                        <td>
                          {ticket.created_at
                            ? new Date(ticket.created_at).toLocaleDateString()
                            : '-'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {activePage === 'Ticket Details' && (
          <section className="content">
            <button onClick={() => setActivePage('All Tickets')}>
              ← Back to All Tickets
            </button>

            {detailLoading && <p>Loading ticket details...</p>}

            {detailError && (
              <p style={{ color: 'red' }}>{detailError}</p>
            )}

            {selectedTicket && (
              <>
                <h2 style={{ marginTop: '24px' }}>
                  {selectedTicket.title}
                </h2>

                <div className="welcome-card">
                  <p><strong>Ticket ID:</strong> {selectedTicket.id}</p>
                  <p><strong>Description:</strong> {selectedTicket.description}</p>
                  <p><strong>Category:</strong> {selectedTicket.category}</p>
                  <p><strong>Requester:</strong> {selectedTicket.requester_email}</p>
                  <p><strong>Status:</strong> {selectedTicket.status}</p>
                  <p><strong>Created:</strong> {selectedTicket.created_at
                    ? new Date(selectedTicket.created_at).toLocaleString()
                    : '-'}</p>
                  <p><strong>Resolution Details:</strong> {selectedTicket.resolution_details || 'Not resolved yet'}</p>
                </div>

                {/* Status Update Section */}
                <div className="welcome-card" style={{ marginTop: '24px' }}>
                  <h3>Update Ticket Status</h3>

                  {statusMessage && (
                    <p style={{ color: 'green' }}>{statusMessage}</p>
                  )}

                  {statusError && (
                    <p style={{ color: 'red' }}>{statusError}</p>
                  )}

                  {selectedTicket.status === 'Open' && (
                    <button
                      onClick={() => handleStatusUpdate('In Progress')}
                      disabled={statusUpdating}
                    >
                      {statusUpdating ? 'Updating...' : 'Mark as In Progress'}
                    </button>
                  )}

                  {selectedTicket.status === 'In Progress' && (
                    <>
                      <label>Resolution Note</label>

                      <textarea
                        value={resolutionNote}
                        onChange={(e) => setResolutionNote(e.target.value)}
                        placeholder="Describe how the issue was resolved..."
                        rows="4"
                        style={{ width: '100%', marginBottom: '12px' }}
                      />

                      <button
                        onClick={() => handleStatusUpdate('Resolved')}
                        disabled={statusUpdating}
                      >
                        {statusUpdating ? 'Resolving...' : 'Resolve Ticket'}
                      </button>
                    </>
                  )}

                  {selectedTicket.status === 'Resolved' && (
                    <p>This ticket has been resolved.</p>
                  )}
                </div>

                <h3 style={{ marginTop: '30px' }}>Ticket History</h3>

                {ticketHistory.length === 0 ? (
                  <p>No history available.</p>
                ) : (
                  <div className="table-container">
                    <table>
                      <thead>
                        <tr>
                          <th>Previous Status</th>
                          <th>New Status</th>
                          <th>Changed At</th>
                          <th>Changed By</th>
                          <th>Resolution Note</th>
                        </tr>
                      </thead>
                      <tbody>
                        {ticketHistory.map((entry, index) => (
                          <tr key={index}>
                            <td>{entry.from_status || '-'}</td>
                            <td>{entry.to_status || '-'}</td>
                            <td>{entry.changed_at
                              ? new Date(entry.changed_at).toLocaleString()
                              : '-'}</td>
                            <td>{entry.changed_by || '-'}</td>
                            <td>{entry.resolution_note || '-'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}
          </section>
        )}
      </main>
    </div>
  )
}

export default App
