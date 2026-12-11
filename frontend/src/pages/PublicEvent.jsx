import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import api from '../services/api'

function PublicEvent() {
  const { eventId } = useParams()

  const [event, setEvent] = useState(null)
  const [tickets, setTickets] = useState([])
  const [formData, setFormData] = useState({
  ticket_category_id: '',
  name: '',
  email: '',
  phone: '',
})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [confirmation, setConfirmation] = useState(null) 

  

  useEffect(() => {
    fetchPublicEvent()
    fetchTickets()
  }, [eventId])

  async function fetchPublicEvent() {
    try {
      const response = await api.get(`/events/public/${eventId}`)
      setEvent(response.data)
    } catch (err) {
      setError('Event not found or not available.')
    } finally {
      setLoading(false)
    }
  }

  async function fetchTickets() {
    try {
        const response = await api.get(
        `/events/${eventId}/tickets/public`
        )
        setTickets(response.data)
    } catch (err) {
        console.log('Unable to load tickets.')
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
  setSubmitting(true)

  try {
    const response = await api.post(
      `/events/${eventId}/registrations/`,
      {
        ...formData,
        ticket_category_id: Number(formData.ticket_category_id),
      }
    )

    setConfirmation(response.data)
  } catch (err) {
    setError(
      err.response?.data?.detail || 'Registration failed. Please try again.'
    )
  } finally {
    setSubmitting(false)
  }
}
  if (loading) {
    return <p className="p-8">Loading event...</p>
  }

//   if (error || !event) {
//     return <p className="p-8 text-red-600">{error || 'Event not found.'}</p>
//   }
if (!event) {
  return <p className="p-8 text-red-600">{error || 'Event not found.'}</p>
}

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow p-6">
        <h1 className="text-2xl font-bold text-blue-600">
          {event.title}
        </h1>
      </header>

      <main className="max-w-3xl mx-auto p-8">
        <div className="bg-white rounded-xl shadow p-8">
          <h2 className="text-2xl font-bold">{event.title}</h2>

          <p className="text-gray-600 mt-4">
            {event.description || 'No description available.'}
          </p>

          <div className="mt-6 space-y-3">
            <p><strong>Venue:</strong> {event.venue || 'Not specified'}</p>
            <p><strong>Start:</strong> {new Date(event.start_date).toLocaleString()}</p>
            <p><strong>End:</strong> {new Date(event.end_date).toLocaleString()}</p>
          </div>
        </div>

        <div className="mt-8">
          <h2 className="text-xl font-bold">Available Tickets</h2>

          {tickets.length === 0 ? (
            <p className="mt-4 text-gray-600">No tickets available.</p>
          ) : (
            tickets.map((ticket) => (
              <div key={ticket.id} className="bg-white p-6 rounded-xl shadow mt-4">
                <h3 className="font-bold text-lg">{ticket.name}</h3>
                <p className="mt-2">{ticket.description}</p>
                <p className="mt-2">Price: ₹{ticket.price}</p>
                <p>Available: {ticket.capacity - ticket.sold_count}</p>
              </div>
            ))
          )}
        </div>
        <div className="bg-white rounded-xl shadow p-8 mt-8">
  <h2 className="text-xl font-bold">Register for this Event</h2>

  {confirmation ? (
    <div className="mt-4">
      <h3 className="text-green-600 font-bold text-lg">
        Registration Successful!
      </h3>
      <p className="mt-2">
        Your Registration ID: <strong>{confirmation.registration_code}</strong>
      </p>
      <p className="mt-2">Name: {confirmation.name}</p>
      <p>Email: {confirmation.email}</p>
    </div>
  ) : (
    <form onSubmit={handleSubmit} className="mt-6 space-y-4">
      <div>
        <label className="block font-medium mb-1">Select Ticket</label>
        <select
          name="ticket_category_id"
          value={formData.ticket_category_id}
          onChange={handleChange}
          required
          className="w-full border rounded-lg p-3"
        >
          <option value="">Choose a ticket</option>
          {tickets.map((ticket) => (
            <option
              key={ticket.id}
              value={ticket.id}
              disabled={ticket.capacity <= ticket.sold_count}
            >
              {ticket.name} - ₹{ticket.price}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block font-medium mb-1">Full Name</label>
        <input
          name="name"
          value={formData.name}
          onChange={handleChange}
          required
          minLength={2}
          className="w-full border rounded-lg p-3"
          placeholder="Enter your name"
        />
      </div>

      <div>
        <label className="block font-medium mb-1">Email</label>
        <input
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          required
          className="w-full border rounded-lg p-3"
          placeholder="Enter your email"
        />
      </div>

      <div>
        <label className="block font-medium mb-1">Phone</label>
        <input
          type="tel"
          name="phone"
          value={formData.phone}
          onChange={handleChange}
          required
          minLength={10}
          maxLength={20}
          className="w-full border rounded-lg p-3"
          placeholder="Enter your phone number"
        />
      </div>

      {error && <p className="text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={submitting || tickets.length === 0}
        className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50"
      >
        {submitting ? 'Registering...' : 'Register Now'}
      </button>
    </form>
  )}
</div>
      </main>
    </div>
  )
}

export default PublicEvent