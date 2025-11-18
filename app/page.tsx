import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen p-8 bg-gray-50">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-4">Live Session Co-Pilot Console</h1>
        <p className="text-lg text-gray-600 mb-8">
          AI-powered console for real-time facilitation of sessions, seminars, and live events.
        </p>

        <div className="grid gap-4 md:grid-cols-2">
          <Link
            href="/sessions/new"
            className="p-6 bg-white rounded-lg shadow hover:shadow-lg transition-shadow border border-gray-200"
          >
            <h2 className="text-xl font-semibold mb-2">Create New Session</h2>
            <p className="text-gray-600">
              Start a new live session with agenda tracking and AI assistance
            </p>
          </Link>

          <Link
            href="/sessions"
            className="p-6 bg-white rounded-lg shadow hover:shadow-lg transition-shadow border border-gray-200"
          >
            <h2 className="text-xl font-semibold mb-2">View Sessions</h2>
            <p className="text-gray-600">
              Browse and manage your existing sessions
            </p>
          </Link>
        </div>
      </div>
    </div>
  );
}
