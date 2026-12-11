
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../services/api'

function CreateEvent() {
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    venue: '',
    start_date: '',
    end_date: '',
  })

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      await api.post('/events/', {
        ...formData,
        start_date: new Date(formData.start_date).toISOString(),
        end_date: new Date(formData.end_date).toISOString(),
      })

      alert('Event created successfully!')
      navigate('/events')
    } catch (err) {
      setError(
        err.response?.data?.detail || 'Unable to create event.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-white shadow px-8 py-4">
        <h1 className="text-xl font-bold text-blue-600">
          Event Management Platform
        </h1>
      </nav>

      <main className="max-w-2xl mx-auto p-8">
        <Link to="/events" className="text-blue-600 hover:underline">
          ← Back to Events
        </Link>

        <h2 className="text-2xl font-bold text-gray-800 mt-6">
          Create New Event
        </h2>

        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow mt-6 space-y-4">
          <div>
            <label className="block font-medium mb-1">Event Title</label>
            <input
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              minLength={3}
              className="w-full border rounded-lg p-3"
              placeholder="e.g. Python Workshop"
            />
          </div>

          <div>
            <label className="block font-medium mb-1">Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              className="w-full border rounded-lg p-3"
              rows="3"
              placeholder="Describe your event"
            />
          </div>

          <div>
            <label className="block font-medium mb-1">Venue</label>
            <input
              name="venue"
              value={formData.venue}
              onChange={handleChange}
              className="w-full border rounded-lg p-3"
              placeholder="e.g. Hyderabad"
            />
          </div>

          <div>
            <label className="block font-medium mb-1">Start Date and Time</label>
            <input
              type="datetime-local"
              name="start_date"
              value={formData.start_date}
              onChange={handleChange}
              required
              className="w-full border rounded-lg p-3"
            />
          </div>

          <div>
            <label className="block font-medium mb-1">End Date and Time</label>
            <input
              type="datetime-local"
              name="end_date"
              value={formData.end_date}
              onChange={handleChange}
              required
              className="w-full border rounded-lg p-3"
            />
          </div>

          {error && (
            <p className="text-red-600">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? 'Creating Event...' : 'Create Event'}
          </button>
        </form>
      </main>
    </div>
  )
}

export default CreateEvent
