import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-4xl mx-auto px-4 py-12 text-center">
        <h1 className="text-5xl font-bold text-gray-900 mb-4">
          Nurse Shift Scheduler
        </h1>
        <p className="text-xl text-gray-600 mb-8">
          Sistem Optimasi Jadwal Shift Perawat dengan Constraint-Based Scheduling
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-12">
          <Link
            href="/dashboard"
            className="p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow"
          >
            <div className="text-4xl mb-4">📊</div>
            <h2 className="text-xl font-semibold mb-2">Dashboard</h2>
            <p className="text-gray-600">
              View statistics and overview
            </p>
          </Link>

          <Link
            href="/nurses"
            className="p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow"
          >
            <div className="text-4xl mb-4">👨‍⚕️</div>
            <h2 className="text-xl font-semibold mb-2">Nurses</h2>
            <p className="text-gray-600">
              Manage nurse data
            </p>
          </Link>

          <Link
            href="/units"
            className="p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow"
          >
            <div className="text-4xl mb-4">🏥</div>
            <h2 className="text-xl font-semibold mb-2">Units</h2>
            <p className="text-gray-600">
              Manage hospital units
            </p>
          </Link>

          <Link
            href="/schedules"
            className="p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow"
          >
            <div className="text-4xl mb-4">📅</div>
            <h2 className="text-xl font-semibold mb-2">Schedules</h2>
            <p className="text-gray-600">
              View and manage schedules
            </p>
          </Link>

          <Link
            href="/schedules/generate"
            className="p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow"
          >
            <div className="text-4xl mb-4">🤖</div>
            <h2 className="text-xl font-semibold mb-2">Generate</h2>
            <p className="text-gray-600">
              Auto-generate optimal schedules
            </p>
          </Link>

          <Link
            href="/api/nurses"
            className="p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow"
          >
            <div className="text-4xl mb-4">🔌</div>
            <h2 className="text-xl font-semibold mb-2">API</h2>
            <p className="text-gray-600">
              Test API endpoints
            </p>
          </Link>
        </div>

        <div className="mt-12 p-6 bg-blue-50 rounded-lg">
          <h3 className="text-lg font-semibold mb-2">Features</h3>
          <ul className="text-left space-y-2 text-gray-700">
            <li>✅ Constraint-based scheduling optimization</li>
            <li>✅ Automatic shift distribution</li>
            <li>✅ Nurse preference consideration</li>
            <li>✅ Workload balancing</li>
            <li>✅ REST API for integration</li>
            <li>✅ Real-time schedule validation</li>
          </ul>
        </div>

        <div className="mt-8 text-sm text-gray-500">
          <p>Built with Next.js 14, PostgreSQL, Sequelize, TypeScript, and Tailwind CSS</p>
        </div>
      </div>
    </div>
  );
}
