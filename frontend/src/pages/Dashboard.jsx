
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'

function Dashboard() {
  const [stats, setStats] = useState({
    events: 0,
    registrations: 0,
    ticketsSold: 0,
  })

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchDashboardStats()
  }, [])

  async function fetchDashboardStats() {
    try {
      const eventsResponse = await api.get('/events/')
      const events = eventsResponse.data

      let totalRegistrations = 0
      let totalTicketsSold = 0

      const results = await Promise.all(
        events.map(async (event) => {
          const [registrationsResponse, ticketsResponse] =
            await Promise.all([
              api.get(`/events/${event.id}/registrations/`),
              api.get(`/events/${event.id}/tickets/`),
            ])

          return {
            registrations: registrationsResponse.data.length,
            ticketsSold: ticketsResponse.data.reduce(
              (total, ticket) =>
                total + Number(ticket.sold_count || 0),
              0
            ),
          }
        })
      )

      results.forEach((result) => {
        totalRegistrations += result.registrations
        totalTicketsSold += result.ticketsSold
      })

      setStats({
        events: events.length,
        registrations: totalRegistrations,
        ticketsSold: totalTicketsSold,
      })
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        'Unable to load dashboard statistics.'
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

      <main className="p-8">
        <h2 className="text-2xl font-bold text-gray-800">
          Welcome to your Dashboard!
        </h2>

        <p className="text-gray-600 mt-2">
          Manage your events, tickets, and registrations here.
        </p>

        <Link
          to="/events"
          className="inline-block mt-6 bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700"
        >
          Manage Events
        </Link>

        {error && (
          <p className="text-red-600 mt-6">{error}</p>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
          <div className="bg-white p-6 rounded-xl shadow">
            <h3 className="font-semibold text-gray-700">
              Total Events
            </h3>
            <p className="text-3xl font-bold text-blue-600 mt-2">
              {loading ? '...' : stats.events}
            </p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow">
            <h3 className="font-semibold text-gray-700">
              Registrations
            </h3>
            <p className="text-3xl font-bold text-green-600 mt-2">
              {loading ? '...' : stats.registrations}
            </p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow">
            <h3 className="font-semibold text-gray-700">
              Tickets Sold
            </h3>
            <p className="text-3xl font-bold text-purple-600 mt-2">
              {loading ? '...' : stats.ticketsSold}
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}

export default Dashboard
