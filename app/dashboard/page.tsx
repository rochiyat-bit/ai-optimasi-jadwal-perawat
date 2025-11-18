import Link from 'next/link';

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Link href="/" className="text-xl font-bold text-indigo-600">
                Nurse Scheduler
              </Link>
            </div>
            <div className="flex items-center space-x-4">
              <Link href="/nurses" className="text-gray-700 hover:text-indigo-600">
                Nurses
              </Link>
              <Link href="/units" className="text-gray-700 hover:text-indigo-600">
                Units
              </Link>
              <Link href="/schedules" className="text-gray-700 hover:text-indigo-600">
                Schedules
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Dashboard</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-500 mb-2">Total Nurses</h3>
            <p className="text-3xl font-bold text-indigo-600">-</p>
            <p className="text-sm text-gray-400 mt-2">Loading...</p>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-500 mb-2">Active Units</h3>
            <p className="text-3xl font-bold text-green-600">-</p>
            <p className="text-sm text-gray-400 mt-2">Loading...</p>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-500 mb-2">Shifts This Month</h3>
            <p className="text-3xl font-bold text-blue-600">-</p>
            <p className="text-sm text-gray-400 mt-2">Loading...</p>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-500 mb-2">Coverage</h3>
            <p className="text-3xl font-bold text-purple-600">-%</p>
            <p className="text-sm text-gray-400 mt-2">Loading...</p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link
              href="/schedules/generate"
              className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-indigo-500 hover:bg-indigo-50 transition-colors text-center"
            >
              <div className="text-2xl mb-2">🤖</div>
              <h3 className="font-medium">Generate Schedule</h3>
              <p className="text-sm text-gray-500 mt-1">Create optimized shifts</p>
            </Link>

            <Link
              href="/nurses/new"
              className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-green-500 hover:bg-green-50 transition-colors text-center"
            >
              <div className="text-2xl mb-2">👨‍⚕️</div>
              <h3 className="font-medium">Add Nurse</h3>
              <p className="text-sm text-gray-500 mt-1">Register new nurse</p>
            </Link>

            <Link
              href="/units/new"
              className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors text-center"
            >
              <div className="text-2xl mb-2">🏥</div>
              <h3 className="font-medium">Add Unit</h3>
              <p className="text-sm text-gray-500 mt-1">Create new unit</p>
            </Link>
          </div>
        </div>

        <div className="mt-8 bg-yellow-50 border-l-4 border-yellow-400 p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-yellow-700">
                <strong>Setup Required:</strong> Please run database setup before using the application.
                Run: <code className="bg-yellow-100 px-2 py-1 rounded">npm run db:setup</code>
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
