'use client';

import { useState } from 'react';

interface AgendaStep {
  id: string;
  phaseName: string;
  stepTitle: string;
  plannedStartOffsetMinutes: number;
  plannedDurationMinutes: number;
  status: 'upcoming' | 'active' | 'completed';
}

interface AgendaPanelProps {
  sessionId: string;
  agendaSteps: AgendaStep[];
  startPlannedAt: Date;
  onStepStatusChange: (stepId: string, status: 'upcoming' | 'active' | 'completed') => void;
}

export default function AgendaPanel({
  sessionId,
  agendaSteps,
  startPlannedAt,
  onStepStatusChange,
}: AgendaPanelProps) {
  const [elapsedMinutes, setElapsedMinutes] = useState(0);

  const formatTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}:${mins.toString().padStart(2, '0')}`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 border-green-500';
      case 'completed':
        return 'bg-gray-100 border-gray-300';
      default:
        return 'bg-white border-gray-200';
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <span className="px-2 py-1 text-xs font-semibold text-green-800 bg-green-200 rounded">Active</span>;
      case 'completed':
        return <span className="px-2 py-1 text-xs font-semibold text-gray-600 bg-gray-200 rounded">Done</span>;
      default:
        return <span className="px-2 py-1 text-xs font-semibold text-blue-600 bg-blue-100 rounded">Upcoming</span>;
    }
  };

  return (
    <div className="h-full flex flex-col bg-white rounded-lg shadow-md overflow-hidden">
      <div className="p-4 bg-blue-600 text-white">
        <h2 className="text-xl font-bold">Agenda</h2>
        <p className="text-sm opacity-90">Session Timeline</p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {agendaSteps.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No agenda steps defined</p>
        ) : (
          agendaSteps.map((step) => (
            <div
              key={step.id}
              className={`p-4 border-2 rounded-lg transition-all ${getStatusColor(step.status)}`}
            >
              <div className="flex justify-between items-start mb-2">
                <div className="flex-1">
                  <p className="text-xs text-gray-600 font-medium">{step.phaseName}</p>
                  <h3 className="text-lg font-semibold text-gray-900 mt-1">{step.stepTitle}</h3>
                </div>
                {getStatusBadge(step.status)}
              </div>

              <div className="flex justify-between items-center text-sm text-gray-600 mt-2">
                <span>
                  Start: {formatTime(step.plannedStartOffsetMinutes)}
                </span>
                <span>
                  Duration: {step.plannedDurationMinutes}min
                </span>
              </div>

              <div className="flex gap-2 mt-3">
                {step.status !== 'active' && (
                  <button
                    onClick={() => onStepStatusChange(step.id, 'active')}
                    className="px-3 py-1 text-xs bg-green-500 text-white rounded hover:bg-green-600"
                  >
                    Set Active
                  </button>
                )}
                {step.status !== 'completed' && (
                  <button
                    onClick={() => onStepStatusChange(step.id, 'completed')}
                    className="px-3 py-1 text-xs bg-gray-500 text-white rounded hover:bg-gray-600"
                  >
                    Mark Done
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
