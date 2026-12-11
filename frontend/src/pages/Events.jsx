import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../services/api'

function Events() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    fetchEvents()
  }, [])

  async function fetchEvents() {
    try {
      const response = await api.get('/events/')
      setEvents(response.data)
    } catch (err) {
      setError(
        err.response?.data?.detail || 'Unable to load events.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-white shadow px-8 py-4 flex justify-between items-center">
        <h1 className="text-xl font-bold text-blue-600">
          Event Management Platform
        </h1>

        <Link to="/dashboard" className="text-blue-600 hover:underline">
          Dashboard
        </Link>
      </nav>

      <main className="p-8">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">
              My Events
            </h2>

            <p className="text-gray-600 mt-2">
              Create and manage your events.
            </p>
          </div>

          <button
            onClick={() => navigate('/events/new')}
            className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700"
          >
            Create Event
          </button>
        </div>

        {loading && (
          <p className="mt-8 text-gray-600">Loading events...</p>
        )}

        {error && (
          <p className="mt-8 text-red-600">{error}</p>
        )}

        {!loading && !error && events.length === 0 && (
          <div className="bg-white rounded-xl shadow p-8 mt-8 text-center">
            <h3 className="text-lg font-semibold text-gray-700">
              No events to display
            </h3>

            <p className="text-gray-500 mt-2">
              Your events will appear here.
            </p>
          </div>
        )}

        {!loading && !error && events.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
            {events.map((event) => (
              <div
                key={event.id}
                onClick={() => navigate(`/events/${event.id}`)}
                className="bg-white rounded-xl shadow p-6 cursor-pointer hover:shadow-lg transition"
              >
                <h3 className="text-lg font-bold text-gray-800">
                  {event.title}
                </h3>

                <p className="text-gray-600 mt-2">
                  {event.description || 'No description available'}
                </p>

                <p className="text-sm text-gray-500 mt-3">
                  Venue: {event.venue || 'Not specified'}
                </p>

                <p className="text-sm text-gray-500 mt-1">
                  Status: {event.status}
                </p>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

export default Events