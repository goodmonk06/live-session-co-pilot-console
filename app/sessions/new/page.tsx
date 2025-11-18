'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function NewSessionPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    facilitatorName: '',
    startPlannedAt: '',
    endPlannedAt: '',
  });

  const [agendaSteps, setAgendaSteps] = useState<
    Array<{
      phaseName: string;
      stepTitle: string;
      plannedStartOffsetMinutes: number;
      plannedDurationMinutes: number;
    }>
  >([]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          agendaSteps: agendaSteps.length > 0 ? agendaSteps : undefined,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create session');
      }

      const session = await response.json();
      router.push(`/sessions/${session.id}/console`);
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  const addAgendaStep = () => {
    setAgendaSteps([
      ...agendaSteps,
      {
        phaseName: '',
        stepTitle: '',
        plannedStartOffsetMinutes: 0,
        plannedDurationMinutes: 10,
      },
    ]);
  };

  const updateAgendaStep = (index: number, field: string, value: any) => {
    const updated = [...agendaSteps];
    (updated[index] as any)[field] = value;
    setAgendaSteps(updated);
  };

  const removeAgendaStep = (index: number) => {
    setAgendaSteps(agendaSteps.filter((_, i) => i !== index));
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Create New Session</h1>
          <p className="text-gray-600 mt-1">Set up a live session with agenda and timeline</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Session Details */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Session Details</h2>

            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-red-700">
                {error}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Session Title *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900"
                  placeholder="e.g., Product Strategy Workshop"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Facilitator Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.facilitatorName}
                  onChange={(e) => setFormData({ ...formData, facilitatorName: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900"
                  placeholder="Your name"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Start Time *
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={formData.startPlannedAt}
                    onChange={(e) => setFormData({ ...formData, startPlannedAt: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    End Time *
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={formData.endPlannedAt}
                    onChange={(e) => setFormData({ ...formData, endPlannedAt: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Agenda Steps */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">Agenda Steps (Optional)</h2>
              <button
                type="button"
                onClick={addAgendaStep}
                className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700"
              >
                + Add Step
              </button>
            </div>

            {agendaSteps.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No agenda steps yet</p>
            ) : (
              <div className="space-y-4">
                {agendaSteps.map((step, index) => (
                  <div key={index} className="border border-gray-200 rounded p-4">
                    <div className="flex justify-between items-start mb-3">
                      <span className="text-sm font-medium text-gray-700">Step {index + 1}</span>
                      <button
                        type="button"
                        onClick={() => removeAgendaStep(index)}
                        className="text-red-600 hover:text-red-800 text-sm"
                      >
                        Remove
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <input
                        type="text"
                        placeholder="Phase name"
                        value={step.phaseName}
                        onChange={(e) => updateAgendaStep(index, 'phaseName', e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900"
                      />
                      <input
                        type="text"
                        placeholder="Step title"
                        value={step.stepTitle}
                        onChange={(e) => updateAgendaStep(index, 'stepTitle', e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900"
                      />
                      <input
                        type="number"
                        placeholder="Start offset (min)"
                        value={step.plannedStartOffsetMinutes}
                        onChange={(e) =>
                          updateAgendaStep(index, 'plannedStartOffsetMinutes', parseInt(e.target.value) || 0)
                        }
                        className="px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900"
                      />
                      <input
                        type="number"
                        placeholder="Duration (min)"
                        value={step.plannedDurationMinutes}
                        onChange={(e) =>
                          updateAgendaStep(index, 'plannedDurationMinutes', parseInt(e.target.value) || 10)
                        }
                        className="px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex justify-between">
            <button
              type="button"
              onClick={() => router.push('/sessions')}
              className="px-6 py-3 bg-gray-200 text-gray-700 rounded hover:bg-gray-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 bg-indigo-600 text-white rounded hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {loading ? 'Creating...' : 'Create Session'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
