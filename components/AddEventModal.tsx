'use client';

import { useState } from 'react';
import { X, Clock } from 'lucide-react';

interface PalletEvent {
  type: 'Unloaded' | 'Pre-Staging' | 'Wrapping' | 'Staging' | 'Failed';
  timestamp: Date;
  notes?: string;
}

interface Pallet {
  _id: string;
  palletId: string;
  createdAt: string;
  currentStatus: 'Unloaded' | 'Pre-Staging' | 'Wrapping' | 'Staging' | 'Completed' | 'Failed';
  events: PalletEvent[];
  completedAt?: string;
  totalProcessingTime?: number;
}

interface AddEventModalProps {
  isOpen: boolean;
  onClose: () => void;
  pallet: Pallet | null;
  onSuccess: () => void;
}

export default function AddEventModal({ isOpen, onClose, pallet, onSuccess }: AddEventModalProps) {
  const [eventType, setEventType] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const eventTypes = [
    { value: 'Unloaded', label: 'Unloaded' },
    { value: 'Pre-Staging', label: 'Pre-Staging' },
    { value: 'Wrapping', label: 'Wrapping' },
    { value: 'Staging', label: 'Staging' },
    { value: 'Failed', label: 'Failed' },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!eventType) {
      setError('Event type is required');
      return;
    }

    if (!pallet) {
      setError('No pallet selected');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch(`/api/pallets/${pallet.palletId}/event`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: eventType,
          notes: notes.trim() || undefined,
        }),
      });

      if (response.ok) {
        setEventType('');
        setNotes('');
        onSuccess();
        onClose();
      } else {
        const data = await response.json();
        setError(data.error || 'Failed to add event');
      }
    } catch (error) {
      setError('Failed to add event');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen || !pallet) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-md w-full">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <Clock className="h-5 w-5 text-primary-600" />
              <h2 className="text-lg font-semibold text-gray-900">
                Add Event - {pallet.palletId}
              </h2>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="h-5 w-5 text-gray-600" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="eventType" className="block text-sm font-medium text-gray-700 mb-1">
                Event Type
              </label>
              <select
                id="eventType"
                value={eventType}
                onChange={(e) => setEventType(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                disabled={loading}
              >
                <option value="">Select event type</option>
                {eventTypes.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-1">
                Notes (Optional)
              </label>
              <textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                placeholder="Add any additional notes..."
                rows={3}
                disabled={loading}
              />
            </div>

            {error && (
              <div className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">
                {error}
              </div>
            )}

            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                disabled={loading}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 transition-colors"
                disabled={loading}
              >
                {loading ? 'Adding...' : 'Add Event'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
