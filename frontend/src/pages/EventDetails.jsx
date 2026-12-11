
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import api from '../services/api'

function EventDetails() {
  const { eventId } = useParams()

  const [event, setEvent] = useState(null)
  const [tickets, setTickets] = useState([])
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    capacity: '',
  })

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const [registrations, setRegistrations] = useState([])
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    fetchEvent()
    fetchTickets()
    fetchRegistrations()
  }, [eventId])

  async function fetchEvent() {
    try {
      const response = await api.get(`/events/${eventId}`)
      setEvent(response.data)
    } catch (err) {
      setError(err.response?.data?.detail || 'Unable to load event.')
    } finally {
      setLoading(false)
    }
  }

  async function fetchTickets() {
    try {
      const response = await api.get(`/events/${eventId}/tickets/`)
      setTickets(response.data)
    } catch (err) {
      setError(err.response?.data?.detail || 'Unable to load tickets.')
    }
  }

  async function fetchRegistrations(search = '') {
    try {
        const response = await api.get(
        `/events/${eventId}/registrations/`,
        {
            params: search ? { search } : {},
        }
        )
        setRegistrations(response.data)
    } catch (err) {
        setError(
        err.response?.data?.detail || 'Unable to load registrations.'
        )
    }
}

async function updateEventStatus(status) {
  try {
    const response = await api.patch(
      `/events/${eventId}/status`,
      { status }
    )

    setEvent(response.data)
    alert(`Event ${status} successfully!`)
  } catch (err) {
    setError(
      err.response?.data?.detail || 'Unable to update event status.'
    )
  }
}

async function exportRegistrations() {
  try {
    const response = await api.get(
      `/events/${eventId}/registrations/export/csv`,
      { responseType: 'blob' }
    )

    const url = window.URL.createObjectURL(
      new Blob([response.data])
    )

    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', 'participants.csv')

    document.body.appendChild(link)
    link.click()
    link.remove()

    window.URL.revokeObjectURL(url)
  } catch (err) {
    setError('Unable to export participants.')
  }
}

  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSaving(true)

    try {
      await api.post(`/events/${eventId}/tickets/`, {
        ...formData,
        price: Number(formData.price),
        capacity: Number(formData.capacity),
      })

      alert('Ticket category created successfully!')

      setFormData({
        name: '',
        description: '',
        price: '',
        capacity: '',
      })

      fetchTickets()
    } catch (err) {
      setError(err.response?.data?.detail || 'Unable to create ticket.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <p className="p-8">Loading event details...</p>
  }

  if (!event) {
    return <p className="p-8 text-red-600">{error || 'Event not found.'}</p>
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-white shadow px-8 py-4">
        <h1 className="text-xl font-bold text-blue-600">
          Event Management Platform
        </h1>
      </nav>

      <main className="max-w-4xl mx-auto p-8">
        <Link to="/events" className="text-blue-600 hover:underline">
          ← Back to Events
        </Link>

        <div className="bg-white rounded-xl shadow p-8 mt-6">
          <h2 className="text-2xl font-bold text-gray-800">
            {event.title}
          </h2>
          <div className="flex flex-wrap gap-3 mt-4">
  <Link
    to={`/events/${event.id}/landing-page`}
    className="bg-purple-600 text-white px-5 py-2 rounded-lg"
  >
    Edit Landing Page
  </Link>

  <Link
    to={`/events/${event.id}/registration-form`}
    className="bg-green-600 text-white px-5 py-2 rounded-lg"
  >
    Build Registration Form
  </Link>
</div>

          <p className="text-gray-600 mt-3">
            {event.description || 'No description available'}
          </p>

          <div className="mt-6 space-y-3">
            <p><strong>Venue:</strong> {event.venue || 'Not specified'}</p>
            <p><strong>Start:</strong> {new Date(event.start_date).toLocaleString()}</p>
            <p><strong>End:</strong> {new Date(event.end_date).toLocaleString()}</p>
            <div className="flex items-center gap-4">
  <p>
    <strong>Status:</strong> {event.status}
  </p>

  {event.status !== 'published' && (
    <button
      type="button"
      onClick={() => updateEventStatus('published')}
      className="bg-green-600 text-white px-4 py-2 rounded-lg"
    >
      Publish Event
    </button>
  )}

  {event.status === 'published' && (
    <button
      type="button"
      onClick={() => updateEventStatus('closed')}
      className="bg-red-600 text-white px-4 py-2 rounded-lg"
    >
      Close Event
    </button>
  )}
</div>
          </div>

          {event.status === 'published' && (
            <div className="mt-6 border-t pt-4">
              <p className="font-semibold text-gray-700">
                Public Event URL
              </p>

              <div className="flex flex-col sm:flex-row gap-3 mt-2">
                <input
                  type="text"
                  readOnly
                  value={`${window.location.origin}/public/events/${event.id}`}
                  className="flex-1 border rounded-lg p-3 bg-gray-50"
                />

                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(
                      `${window.location.origin}/public/events/${event.id}`
                    )
                    alert('Public event link copied!')
                  }}
                  className="bg-blue-600 text-white px-5 py-3 rounded-lg hover:bg-blue-700"
                >
                  Copy Link
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl shadow p-8 mt-8">
          <h3 className="text-xl font-bold text-gray-800">
            Create Ticket Category
          </h3>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block font-medium mb-1">Ticket Name</label>
              <input
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                minLength={2}
                className="w-full border rounded-lg p-3"
                placeholder="e.g. General Admission"
              />
            </div>

            <div>
              <label className="block font-medium mb-1">Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                className="w-full border rounded-lg p-3"
                placeholder="Describe this ticket"
                rows="2"
              />
            </div>

            <div>
              <label className="block font-medium mb-1">Price (₹)</label>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                required
                min="0"
                step="0.01"
                className="w-full border rounded-lg p-3"
                placeholder="500"
              />
            </div>

            <div>
              <label className="block font-medium mb-1">Capacity</label>
              <input
                type="number"
                name="capacity"
                value={formData.capacity}
                onChange={handleChange}
                required
                min="1"
                className="w-full border rounded-lg p-3"
                placeholder="100"
              />
            </div>

            {error && <p className="text-red-600">{error}</p>}

            <button
              type="submit"
              disabled={saving}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {saving ? 'Creating...' : 'Create Ticket'}
            </button>
          </form>
        </div>

        <div className="mt-8">
          <h3 className="text-xl font-bold text-gray-800">
            Ticket Categories
          </h3>

          {tickets.length === 0 ? (
            <p className="text-gray-600 mt-4">
              No ticket categories created yet.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
              {tickets.map((ticket) => (
                <div key={ticket.id} className="bg-white rounded-xl shadow p-6">
                  <h4 className="text-lg font-bold">{ticket.name}</h4>
                  <p className="text-gray-600 mt-2">
                    {ticket.description || 'No description'}
                  </p>
                  <p className="mt-3">Price: ₹{ticket.price}</p>
                  <p>Capacity: {ticket.capacity}</p>
                  <p>Sold: {ticket.sold_count}</p>
                  <p>Available: {ticket.capacity - ticket.sold_count}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-10">
  <div className="flex justify-between items-center">
    <h3 className="text-xl font-bold text-gray-800">
        Registered Participants
    </h3>

    <button
        onClick={exportRegistrations}
        className="bg-green-600 text-white px-5 py-2 rounded-lg hover:bg-green-700"
    >
        Export CSV
    </button>
  </div>

  <div className="flex gap-3 mt-4">
    <input
      type="text"
      value={searchTerm}
      onChange={(e) => setSearchTerm(e.target.value)}
      placeholder="Search by name or email"
      className="flex-1 border rounded-lg p-3"
    />

    <button
      onClick={() => fetchRegistrations(searchTerm)}
      className="bg-blue-600 text-white px-5 rounded-lg"
    >
      Search
    </button>
  </div>

  {registrations.length === 0 ? (
    <p className="text-gray-600 mt-4">
      No participants registered yet.
    </p>
  ) : (
    <div className="bg-white rounded-xl shadow mt-4 overflow-x-auto">
      <table className="w-full text-left">
        <thead className="bg-gray-50">
          <tr>
            <th className="p-4">Name</th>
            <th className="p-4">Email</th>
            <th className="p-4">Phone</th>
            <th className="p-4">Registration ID</th>
            <th className="p-4">Custom Responses</th>
          </tr>
        </thead>

        <tbody>
          {registrations.map((registration) => (
            <tr key={registration.id} className="border-t">
              <td className="p-4">{registration.name}</td>
              <td className="p-4">{registration.email}</td>
              <td className="p-4">{registration.phone}</td>
              <td className="p-4">{registration.registration_code}</td>
              <td className="p-4">
                {registration.form_data &&
                Object.keys(registration.form_data).length > 0 ? (
                    Object.entries(registration.form_data).map(([key, value]) => (
                    <p key={key}>
                        <strong>{key.replaceAll('_', ' ')}:</strong>{' '}
                        {Array.isArray(value) ? value.join(', ') : String(value)}
                    </p>
                    ))
                ) : (
                    'No custom responses'
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )}
</div>
      </main>
    </div>
  )
}

export default EventDetails
