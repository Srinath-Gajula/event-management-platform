import { Link } from 'react-router-dom'

function Dashboard() {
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

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
          <div className="bg-white p-6 rounded-xl shadow">
            <h3 className="font-semibold text-gray-700">Total Events</h3>
            <p className="text-3xl font-bold text-blue-600 mt-2">0</p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow">
            <h3 className="font-semibold text-gray-700">Registrations</h3>
            <p className="text-3xl font-bold text-green-600 mt-2">0</p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow">
            <h3 className="font-semibold text-gray-700">Tickets Sold</h3>
            <p className="text-3xl font-bold text-purple-600 mt-2">0</p>
          </div>
        </div>
      </main>
    </div>
  )
}

export default Dashboard