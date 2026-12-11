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

  const [customResponses, setCustomResponses] = useState({})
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

function handleCustomChange(key, value) {
  setCustomResponses({
    ...customResponses,
    [key]: value,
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
        form_data: customResponses,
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

const landingPage = event.landing_page || {}
const customFields = event.registration_form?.fields || []

  return (
  <div
    className="min-h-screen"
    style={{
      backgroundColor: landingPage.background_color || '#f3f4f6',
      fontFamily: landingPage.font || 'Arial',
    }}
  >
    <header className="bg-white shadow p-6">
      <h1
        className="text-3xl font-bold"
        style={{ color: landingPage.primary_color || '#2563eb' }}
      >
        {landingPage.heading || event.title}
      </h1>

      {landingPage.subtitle && (
        <p className="text-gray-600 mt-2">{landingPage.subtitle}</p>
      )}
    </header>

    <main className="max-w-3xl mx-auto p-8">
      {/* Event information */}
      <div className="bg-white rounded-xl shadow p-8">
        <h2 className="text-2xl font-bold">Event Information</h2>

        <p className="text-gray-600 mt-4">
          {event.description || 'No description available.'}
        </p>

        <div className="mt-6 space-y-3">
          <p><strong>Venue:</strong> {event.venue || 'Not specified'}</p>
          <p><strong>Start:</strong> {new Date(event.start_date).toLocaleString()}</p>
          <p><strong>End:</strong> {new Date(event.end_date).toLocaleString()}</p>
        </div>
      </div>

      {/* Event highlights */}
      {landingPage.highlights?.length > 0 && (
        <div className="bg-white rounded-xl shadow p-8 mt-8">
          <h2 className="text-xl font-bold">Event Highlights</h2>

          <ul className="mt-4 space-y-3">
            {landingPage.highlights.map((highlight, index) => (
              <li key={index} className="flex gap-2">
                <span style={{ color: landingPage.primary_color || '#2563eb' }}>
                  ✓
                </span>
                {highlight}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Custom landing page sections */}
      {landingPage.sections
        ?.filter((section) => section.visible)
        .map((section, index) => (
          <div key={index} className="bg-white rounded-xl shadow p-8 mt-8">
            <h2
              className="text-xl font-bold"
              style={{ color: landingPage.primary_color || '#2563eb' }}
            >
              {section.title}
            </h2>

            <p className="mt-4 text-gray-600 whitespace-pre-line">
              {section.content}
            </p>
          </div>
        ))}

      {/* Available tickets */}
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

      {/* Registration */}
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

            {customFields.map((field) => (
  <div key={field.key}>
    <label className="block font-medium mb-1">
      {field.label}
      {field.required && <span className="text-red-600"> *</span>}
    </label>

    {field.field_type === 'long_text' ? (
      <textarea
        value={customResponses[field.key] || ''}
        onChange={(e) =>
          handleCustomChange(field.key, e.target.value)
        }
        required={field.required}
        className="w-full border rounded-lg p-3"
        rows="3"
      />
    ) : field.field_type === 'dropdown' ? (
      <select
        value={customResponses[field.key] || ''}
        onChange={(e) =>
          handleCustomChange(field.key, e.target.value)
        }
        required={field.required}
        className="w-full border rounded-lg p-3"
      >
        <option value="">Select an option</option>
        {field.options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    ) : field.field_type === 'radio' ? (
      <div className="space-y-2">
        {field.options.map((option) => (
          <label key={option} className="flex items-center gap-2">
            <input
              type="radio"
              name={field.key}
              value={option}
              checked={customResponses[field.key] === option}
              onChange={(e) =>
                handleCustomChange(field.key, e.target.value)
              }
              required={field.required}
            />
            {option}
          </label>
        ))}
      </div>
    ) : field.field_type === 'checkbox' ? (
      <div className="space-y-2">
        {field.options.map((option) => (
          <label key={option} className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={(customResponses[field.key] || []).includes(option)}
              onChange={(e) => {
                const current = customResponses[field.key] || []
                const updated = e.target.checked
                  ? [...current, option]
                  : current.filter((item) => item !== option)

                handleCustomChange(field.key, updated)
              }}
            />
            {option}
          </label>
        ))}
      </div>
    ) : (
      <input
        type={
          field.field_type === 'short_text' ? 'text' : field.field_type
        }
        value={customResponses[field.key] || ''}
        onChange={(e) =>
          handleCustomChange(field.key, e.target.value)
        }
        required={field.required}
        className="w-full border rounded-lg p-3"
      />
    )}
  </div>
))}

            {error && <p className="text-red-600">{error}</p>}

            <button
              type="submit"
              disabled={submitting || tickets.length === 0}
              className="text-white px-6 py-3 rounded-lg disabled:opacity-50"
              style={{
                backgroundColor: landingPage.primary_color || '#2563eb',
              }}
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