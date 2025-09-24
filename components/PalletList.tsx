'use client';

import { useState } from 'react';
import { format } from 'date-fns';
import { Package, Clock, Plus, ArrowRight, DoorOpen, MapPin } from 'lucide-react';
import PalletTimeline from './PalletTimeline';
import AddPalletModal from './AddPalletModal';
import AddEventModal from './AddEventModal';

interface PalletEvent {
  type: 'Unloaded' | 'Pre-Staging' | 'Wrapping' | 'Staging' | 'Failed';
  timestamp: Date;
  source: string;
  doorId?: string;
  doorName?: string;
  notes?: string;
  confidence?: number;
  boundingBox?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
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

interface PalletListProps {
  pallets: Pallet[];
  onPalletUpdate: () => void;
}

export default function PalletList({ pallets, onPalletUpdate }: PalletListProps) {
  const [selectedPallet, setSelectedPallet] = useState<Pallet | null>(null);
  const [showAddPallet, setShowAddPallet] = useState(false);
  const [showAddEvent, setShowAddEvent] = useState(false);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Unloaded':
        return 'status-unloaded';
      case 'Pre-Staging':
        return 'status-pre-staging';
      case 'Wrapping':
        return 'status-wrapping';
      case 'Staging':
        return 'status-staging';
      case 'Completed':
        return 'status-completed';
      case 'Failed':
        return 'status-failed';
      default:
        return 'status-unloaded';
    }
  };

  const getNextStage = (currentStatus: string) => {
    switch (currentStatus) {
      case 'Unloaded':
        return 'Pre-Staging';
      case 'Pre-Staging':
        return 'Wrapping';
      case 'Wrapping':
        return 'Staging';
      case 'Staging':
        return 'Completed';
      default:
        return null;
    }
  };

  const getCurrentDoor = (pallet: Pallet) => {
    // Get the most recent event with door information
    const recentEvent = pallet.events
      .filter(event => event.doorName)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0];
    
    return recentEvent?.doorName || 'Unknown';
  };

  const handleQuickTransition = async (pallet: Pallet) => {
    const nextStage = getNextStage(pallet.currentStatus);
    if (!nextStage) return;

    try {
      const response = await fetch(`/api/pallets/${pallet.palletId}/event`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: nextStage,
          notes: 'Quick transition',
        }),
      });

      if (response.ok) {
        onPalletUpdate();
      }
    } catch (error) {
      console.error('Error transitioning pallet:', error);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Package className="h-5 w-5 text-gray-600" />
          <span className="text-sm text-gray-600">
            {pallets.length} pallets
          </span>
        </div>
        <button
          onClick={() => setShowAddPallet(true)}
          className="flex items-center space-x-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
        >
          <Plus className="h-4 w-4" />
          <span>Add Pallet</span>
        </button>
      </div>

      {/* Pallet List */}
      <div className="space-y-2">
        {pallets.map((pallet) => (
          <div
            key={pallet._id}
            className="p-4 border border-gray-200 rounded-lg hover:border-gray-300 transition-colors cursor-pointer"
            onClick={() => setSelectedPallet(pallet)}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <Package className="h-5 w-5 text-gray-600" />
                  <span className="font-medium text-gray-900">{pallet.palletId}</span>
                </div>
                <span className={`status-badge ${getStatusColor(pallet.currentStatus)}`}>
                  {pallet.currentStatus}
                </span>
                <div className="flex items-center space-x-1 text-sm text-gray-500">
                  <Clock className="h-4 w-4" />
                  <span>
                    {format(new Date(pallet.createdAt), 'MMM dd, HH:mm')}
                  </span>
                </div>
                <div className="flex items-center space-x-1 text-sm text-blue-600">
                  <DoorOpen className="h-4 w-4" />
                  <span>{getCurrentDoor(pallet)}</span>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                {pallet.totalProcessingTime && (
                  <span className="text-sm text-gray-600">
                    {pallet.totalProcessingTime} min
                  </span>
                )}
                {getNextStage(pallet.currentStatus) && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleQuickTransition(pallet);
                    }}
                    className="flex items-center space-x-1 px-3 py-1 text-sm bg-primary-100 text-primary-700 rounded-md hover:bg-primary-200 transition-colors"
                  >
                    <ArrowRight className="h-3 w-3" />
                    <span>{getNextStage(pallet.currentStatus)}</span>
                  </button>
                )}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedPallet(pallet);
                    setShowAddEvent(true);
                  }}
                  className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors"
                >
                  Add Event
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modals */}
      {selectedPallet && (
        <PalletTimeline
          pallet={selectedPallet}
          onClose={() => setSelectedPallet(null)}
          onUpdate={onPalletUpdate}
        />
      )}

      <AddPalletModal
        isOpen={showAddPallet}
        onClose={() => setShowAddPallet(false)}
        onSuccess={onPalletUpdate}
      />

      <AddEventModal
        isOpen={showAddEvent}
        onClose={() => setShowAddEvent(false)}
        pallet={selectedPallet}
        onSuccess={onPalletUpdate}
      />
    </div>
  );
}
