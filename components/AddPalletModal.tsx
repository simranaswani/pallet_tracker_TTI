'use client';

import { useState } from 'react';
import { X, Package } from 'lucide-react';

interface AddPalletModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function AddPalletModal({ isOpen, onClose, onSuccess }: AddPalletModalProps) {
  const [palletId, setPalletId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!palletId.trim()) {
      setError('Pallet ID is required');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/pallets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ palletId: palletId.trim() }),
      });

      if (response.ok) {
        setPalletId('');
        onSuccess();
        onClose();
      } else {
        const data = await response.json();
        setError(data.error || 'Failed to create pallet');
      }
    } catch (error) {
      setError('Failed to create pallet');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-md w-full">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <Package className="h-5 w-5 text-primary-600" />
              <h2 className="text-lg font-semibold text-gray-900">Add New Pallet</h2>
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
              <label htmlFor="palletId" className="block text-sm font-medium text-gray-700 mb-1">
                Pallet ID
              </label>
              <input
                type="text"
                id="palletId"
                value={palletId}
                onChange={(e) => setPalletId(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                placeholder="Enter pallet ID (e.g., PALLET123)"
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
                {loading ? 'Creating...' : 'Create Pallet'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
