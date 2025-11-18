'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface Session {
  id: string;
  title: string;
  facilitatorName: string;
  startPlannedAt: string;
  endPlannedAt: string;
  _count: {
    timelineItems: number;
    agendaSteps: number;
  };
}

export default function SessionsPage() {
  const router = useRouter();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSessions = async () => {
      try {
        const response = await fetch('/api/sessions');
        if (response.ok) {
          const data = await response.json();
          setSessions(data);
        }
      } catch (error) {
        console.error('Error fetching sessions:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchSessions();
  }, []);

  const formatDateTime = (dateStr: string) => {
    return new Date(dateStr).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getSessionStatus = (startDate: string, endDate: string) => {
    const now = new Date();
    const start = new Date(startDate);
    const end = new Date(endDate);

    if (now < start) {
      return { label: 'Upcoming', color: 'bg-blue-100 text-blue-800' };
    } else if (now >= start && now <= end) {
      return { label: 'Live', color: 'bg-green-100 text-green-800' };
    } else {
      return { label: 'Completed', color: 'bg-gray-100 text-gray-800' };
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-6xl mx-auto">
          <p className="text-center text-gray-600">Loading sessions...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Live Sessions</h1>
            <p className="text-gray-600 mt-1">Manage your facilitated sessions</p>
          </div>
          <Link
            href="/sessions/new"
            className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium"
          >
            + New Session
          </Link>
        </div>

        {sessions.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <p className="text-gray-500 mb-4">No sessions yet</p>
            <Link
              href="/sessions/new"
              className="inline-block px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
            >
              Create Your First Session
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {sessions.map((session) => {
              const status = getSessionStatus(session.startPlannedAt, session.endPlannedAt);
              return (
                <div
                  key={session.id}
                  className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow overflow-hidden border border-gray-200"
                >
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-3">
                      <h3 className="text-xl font-semibold text-gray-900 flex-1">
                        {session.title}
                      </h3>
                      <span className={`px-2 py-1 text-xs font-semibold rounded ${status.color}`}>
                        {status.label}
                      </span>
                    </div>

                    <p className="text-sm text-gray-600 mb-4">
                      Facilitator: {session.facilitatorName}
                    </p>

                    <div className="text-sm text-gray-500 mb-4">
                      <p>Start: {formatDateTime(session.startPlannedAt)}</p>
                      <p>End: {formatDateTime(session.endPlannedAt)}</p>
                    </div>

                    <div className="flex gap-4 text-sm text-gray-600 mb-4">
                      <span>📋 {session._count.agendaSteps} steps</span>
                      <span>📝 {session._count.timelineItems} items</span>
                    </div>

                    <Link
                      href={`/sessions/${session.id}/console`}
                      className="block w-full px-4 py-2 bg-indigo-600 text-white text-center rounded hover:bg-indigo-700 font-medium"
                    >
                      Open Console
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
