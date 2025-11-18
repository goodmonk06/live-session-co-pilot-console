'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import AgendaPanel from '@/components/console/AgendaPanel';
import TimelinePanel from '@/components/console/TimelinePanel';
import AISuggestionsPanel from '@/components/console/AISuggestionsPanel';

interface Session {
  id: string;
  title: string;
  facilitatorName: string;
  startPlannedAt: string;
  endPlannedAt: string;
  agendaSteps: any[];
  timelineItems: any[];
}

export default function ConsolePage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const [sessionId, setSessionId] = useState<string>('');
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    params.then(({ id }) => setSessionId(id));
  }, [params]);

  const fetchSession = async () => {
    if (!sessionId) return;
    try {
      const response = await fetch(`/api/sessions/${sessionId}`);
      if (!response.ok) {
        throw new Error('Failed to fetch session');
      }
      const data = await response.json();
      setSession(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (sessionId) {
      fetchSession();
      // Poll for updates every 5 seconds
      const interval = setInterval(fetchSession, 5000);
      return () => clearInterval(interval);
    }
  }, [sessionId]);

  const handleStepStatusChange = async (stepId: string, status: string) => {
    try {
      const response = await fetch(`/api/sessions/${sessionId}/agenda/${stepId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });

      if (!response.ok) {
        throw new Error('Failed to update step status');
      }

      // Refresh session data
      await fetchSession();
    } catch (err) {
      console.error('Error updating step status:', err);
      alert('Failed to update step status');
    }
  };

  const handleAddTimelineItem = async (itemType: string, content: string) => {
    try {
      const response = await fetch(`/api/sessions/${sessionId}/timeline`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          itemType,
          contentMarkdown: content,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to add timeline item');
      }

      // Refresh session data
      await fetchSession();
    } catch (err) {
      console.error('Error adding timeline item:', err);
      alert('Failed to add timeline item');
    }
  };

  const handleGenerateSuggestions = async () => {
    const response = await fetch(`/api/sessions/${sessionId}/ai-suggest-next`, {
      method: 'POST',
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to generate suggestions');
    }

    const suggestions = await response.json();

    // Refresh session to show the AI suggestion in timeline
    await fetchSession();

    return suggestions;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading console...</p>
        </div>
      </div>
    );
  }

  if (error || !session) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error || 'Session not found'}</p>
          <button
            onClick={() => router.push('/sessions')}
            className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700"
          >
            Back to Sessions
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-full mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{session.title}</h1>
              <p className="text-sm text-gray-600">
                Facilitator: {session.facilitatorName} • {new Date(session.startPlannedAt).toLocaleString()}
              </p>
            </div>
            <button
              onClick={() => router.push('/sessions')}
              className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded"
            >
              ← Back
            </button>
          </div>
        </div>
      </div>

      {/* Main Console Layout */}
      <div className="max-w-full mx-auto p-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4" style={{ height: 'calc(100vh - 250px)' }}>
          {/* Left: Agenda */}
          <AgendaPanel
            sessionId={session.id}
            agendaSteps={session.agendaSteps}
            startPlannedAt={new Date(session.startPlannedAt)}
            onStepStatusChange={handleStepStatusChange}
          />

          {/* Right: Timeline */}
          <TimelinePanel
            sessionId={session.id}
            timelineItems={session.timelineItems}
            onAddItem={handleAddTimelineItem}
          />
        </div>

        {/* Bottom: AI Suggestions */}
        <AISuggestionsPanel
          sessionId={session.id}
          onGenerateSuggestions={handleGenerateSuggestions}
        />
      </div>
    </div>
  );
}
