'use client';

import { format } from 'date-fns';
import { X, Clock, CheckCircle, AlertCircle } from 'lucide-react';

interface PalletEvent {
  type: 'Unloaded' | 'Pre-Staging' | 'Wrapping' | 'Staging' | 'Failed';
  timestamp: Date;
  source: string;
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

interface PalletTimelineProps {
  pallet: Pallet;
  onClose: () => void;
  onUpdate: () => void;
}

export default function PalletTimeline({ pallet, onClose, onUpdate }: PalletTimelineProps) {
  const stages = ['Unloaded', 'Pre-Staging', 'Wrapping', 'Staging'];
  const completedStages = pallet.events.map(event => event.type);
  
  const getStageStatus = (stage: string) => {
    if (completedStages.includes(stage)) {
      return 'completed';
    }
    if (pallet.currentStatus === stage) {
      return 'current';
    }
    if (stages.indexOf(stage) < stages.indexOf(pallet.currentStatus)) {
      return 'completed';
    }
    return 'pending';
  };

  const getEventForStage = (stage: string) => {
    return pallet.events.find(event => event.type === stage);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                Pallet {pallet.palletId}
              </h2>
              <p className="text-sm text-gray-600">
                Created {format(new Date(pallet.createdAt), 'MMM dd, yyyy HH:mm')}
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="h-5 w-5 text-gray-600" />
            </button>
          </div>

          {/* Timeline */}
          <div className="space-y-4">
            {stages.map((stage, index) => {
              const status = getStageStatus(stage);
              const event = getEventForStage(stage);
              
              return (
                <div key={stage} className="flex items-start space-x-4">
                  {/* Timeline line */}
                  <div className="flex flex-col items-center">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      status === 'completed' 
                        ? 'bg-green-100 text-green-600' 
                        : status === 'current'
                        ? 'bg-blue-100 text-blue-600'
                        : 'bg-gray-100 text-gray-400'
                    }`}>
                      {status === 'completed' ? (
                        <CheckCircle className="h-5 w-5" />
                      ) : status === 'current' ? (
                        <Clock className="h-5 w-5" />
                      ) : (
                        <div className="w-3 h-3 rounded-full bg-gray-300" />
                      )}
                    </div>
                    {index < stages.length - 1 && (
                      <div className={`w-0.5 h-8 mt-2 ${
                        status === 'completed' ? 'bg-green-200' : 'bg-gray-200'
                      }`} />
                    )}
                  </div>

                  {/* Stage content */}
                  <div className="flex-1 pb-4">
                    <div className="flex items-center justify-between">
                      <h3 className={`font-medium ${
                        status === 'completed' 
                          ? 'text-green-900' 
                          : status === 'current'
                          ? 'text-blue-900'
                          : 'text-gray-500'
                      }`}>
                        {stage}
                      </h3>
                      {event && (
                        <span className="text-sm text-gray-500">
                          {format(new Date(event.timestamp), 'HH:mm')}
                        </span>
                      )}
                    </div>
                    {event && (
                      <div className="mt-1 space-y-1">
                        <div className="flex items-center space-x-2 text-sm text-gray-600">
                          <span className="font-medium">Camera:</span>
                          <span className="px-2 py-1 bg-gray-100 rounded text-xs">
                            {event.source}
                          </span>
                          {event.confidence && (
                            <>
                              <span className="font-medium">Confidence:</span>
                              <span className={`px-2 py-1 rounded text-xs ${
                                event.confidence > 0.9 ? 'bg-green-100 text-green-800' :
                                event.confidence > 0.8 ? 'bg-yellow-100 text-yellow-800' :
                                'bg-red-100 text-red-800'
                              }`}>
                                {Math.round(event.confidence * 100)}%
                              </span>
                            </>
                          )}
                        </div>
                        {event.notes && (
                          <p className="text-sm text-gray-600">{event.notes}</p>
                        )}
                        {event.boundingBox && (
                          <div className="text-xs text-gray-500">
                            Bounding Box: {event.boundingBox.x}, {event.boundingBox.y} 
                            ({event.boundingBox.width}×{event.boundingBox.height})
                          </div>
                        )}
                      </div>
                    )}
                    {status === 'current' && (
                      <div className="mt-2">
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          In Progress
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Summary */}
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-600">Current Status:</span>
                <span className="ml-2 font-medium">{pallet.currentStatus}</span>
              </div>
              {pallet.totalProcessingTime && (
                <div>
                  <span className="text-gray-600">Total Time:</span>
                  <span className="ml-2 font-medium">{pallet.totalProcessingTime} minutes</span>
                </div>
              )}
              {pallet.completedAt && (
                <div>
                  <span className="text-gray-600">Completed:</span>
                  <span className="ml-2 font-medium">
                    {format(new Date(pallet.completedAt), 'MMM dd, HH:mm')}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
