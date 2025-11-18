'use client';

import { useState } from 'react';

interface AISuggestions {
  nextQuestions: string[];
  closingStatements: string[];
  reasoning?: string;
}

interface AISuggestionsPanelProps {
  sessionId: string;
  onGenerateSuggestions: () => Promise<AISuggestions>;
}

export default function AISuggestionsPanel({
  sessionId,
  onGenerateSuggestions,
}: AISuggestionsPanelProps) {
  const [suggestions, setSuggestions] = useState<AISuggestions | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    try {
      const newSuggestions = await onGenerateSuggestions();
      setSuggestions(newSuggestions);
    } catch (err: any) {
      setError(err.message || 'Failed to generate suggestions');
      console.error('Error generating suggestions:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      <div className="p-4 bg-indigo-600 text-white flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold">AI Suggestions</h2>
          <p className="text-sm opacity-90">Next steps & closing statements</p>
        </div>
        <button
          onClick={handleGenerate}
          disabled={loading}
          className="px-4 py-2 bg-white text-indigo-600 rounded hover:bg-indigo-50 disabled:bg-gray-200 disabled:text-gray-500 disabled:cursor-not-allowed font-medium"
        >
          {loading ? '🤔 Thinking...' : '🤖 Get Suggestions'}
        </button>
      </div>

      <div className="p-4">
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-red-700 text-sm">
            {error}
          </div>
        )}

        {!suggestions && !loading && !error && (
          <p className="text-gray-500 text-center py-8">
            Click &quot;Get Suggestions&quot; to receive AI-powered recommendations
          </p>
        )}

        {suggestions && (
          <div className="space-y-4">
            {/* Next Questions */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2 flex items-center">
                <span className="mr-2">💭</span>
                Next Questions
              </h3>
              <ul className="space-y-2">
                {suggestions.nextQuestions.map((question, idx) => (
                  <li
                    key={idx}
                    className="p-3 bg-blue-50 border border-blue-200 rounded text-gray-800"
                  >
                    {question}
                  </li>
                ))}
              </ul>
            </div>

            {/* Closing Statements */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2 flex items-center">
                <span className="mr-2">🎯</span>
                Closing Statements
              </h3>
              <ul className="space-y-2">
                {suggestions.closingStatements.map((statement, idx) => (
                  <li
                    key={idx}
                    className="p-3 bg-green-50 border border-green-200 rounded text-gray-800"
                  >
                    {statement}
                  </li>
                ))}
              </ul>
            </div>

            {/* Reasoning */}
            {suggestions.reasoning && (
              <div className="pt-4 border-t">
                <p className="text-sm text-gray-600">
                  <span className="font-semibold">AI Reasoning:</span> {suggestions.reasoning}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
