'use client';

import { useState } from 'react';

interface TimelineItem {
  id: string;
  ts: Date;
  itemType: 'note' | 'question' | 'highlight' | 'system';
  contentMarkdown: string;
}

interface TimelinePanelProps {
  sessionId: string;
  timelineItems: TimelineItem[];
  onAddItem: (itemType: string, content: string) => void;
}

export default function TimelinePanel({
  sessionId,
  timelineItems,
  onAddItem,
}: TimelinePanelProps) {
  const [newItemType, setNewItemType] = useState<'note' | 'question' | 'highlight'>('note');
  const [newContent, setNewContent] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newContent.trim()) {
      onAddItem(newItemType, newContent.trim());
      setNewContent('');
    }
  };

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getItemIcon = (type: string) => {
    switch (type) {
      case 'note':
        return '📝';
      case 'question':
        return '❓';
      case 'highlight':
        return '⭐';
      case 'system':
        return '🤖';
      default:
        return '📄';
    }
  };

  const getItemColor = (type: string) => {
    switch (type) {
      case 'note':
        return 'border-l-blue-500 bg-blue-50';
      case 'question':
        return 'border-l-yellow-500 bg-yellow-50';
      case 'highlight':
        return 'border-l-purple-500 bg-purple-50';
      case 'system':
        return 'border-l-gray-500 bg-gray-50';
      default:
        return 'border-l-gray-300 bg-white';
    }
  };

  return (
    <div className="h-full flex flex-col bg-white rounded-lg shadow-md overflow-hidden">
      <div className="p-4 bg-purple-600 text-white">
        <h2 className="text-xl font-bold">Timeline</h2>
        <p className="text-sm opacity-90">Session Notes & Highlights</p>
      </div>

      {/* Add Item Form */}
      <form onSubmit={handleSubmit} className="p-4 border-b bg-gray-50">
        <div className="flex gap-2 mb-2">
          {(['note', 'question', 'highlight'] as const).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setNewItemType(type)}
              className={`px-3 py-1 text-sm rounded ${
                newItemType === type
                  ? 'bg-purple-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {getItemIcon(type)} {type.charAt(0).toUpperCase() + type.slice(1)}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            placeholder={`Add a ${newItemType}...`}
            className="flex-1 px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-purple-500 text-gray-900"
          />
          <button
            type="submit"
            disabled={!newContent.trim()}
            className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            Add
          </button>
        </div>
      </form>

      {/* Timeline Items */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {timelineItems.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No timeline items yet</p>
        ) : (
          timelineItems.map((item) => (
            <div
              key={item.id}
              className={`p-3 border-l-4 rounded ${getItemColor(item.itemType)}`}
            >
              <div className="flex justify-between items-start mb-1">
                <span className="text-lg">{getItemIcon(item.itemType)}</span>
                <span className="text-xs text-gray-500">{formatTime(item.ts)}</span>
              </div>
              <div className="text-sm text-gray-800 whitespace-pre-wrap">
                {item.contentMarkdown}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
