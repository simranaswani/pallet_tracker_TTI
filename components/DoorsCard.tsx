'use client';

import { useState, useEffect } from 'react';
import { DoorOpen, MapPin, Activity, AlertCircle, CheckCircle, Wrench, XCircle } from 'lucide-react';

interface Door {
  _id: string;
  doorId: string;
  name: string;
  location: {
    x: number;
    y: number;
    zone: string;
  };
  status: 'Active' | 'Inactive' | 'Maintenance' | 'Offline';
  type: 'Inbound' | 'Outbound' | 'Internal';
  capacity: number;
  currentLoad: number;
  isOccupied: boolean;
  currentPalletId?: string;
  lastActivity?: string;
}

interface DoorsCardProps {
  doors: Door[];
}

export default function DoorsCard({ doors }: DoorsCardProps) {
  const [showBlueprint, setShowBlueprint] = useState(false);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Active':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'Inactive':
        return <XCircle className="h-4 w-4 text-gray-400" />;
      case 'Maintenance':
        return <Wrench className="h-4 w-4 text-yellow-500" />;
      case 'Offline':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      default:
        return <XCircle className="h-4 w-4 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active':
        return 'text-green-600 bg-green-50';
      case 'Inactive':
        return 'text-gray-600 bg-gray-50';
      case 'Maintenance':
        return 'text-yellow-600 bg-yellow-50';
      case 'Offline':
        return 'text-red-600 bg-red-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'Inbound':
        return 'text-blue-600 bg-blue-50';
      case 'Outbound':
        return 'text-purple-600 bg-purple-50';
      case 'Internal':
        return 'text-orange-600 bg-orange-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  const activeDoors = doors.filter(door => door.status === 'Active').length;
  const occupiedDoors = doors.filter(door => door.isOccupied).length;

  return (
    <div className="card h-[28rem] flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <DoorOpen className="h-5 w-5 text-gray-600" />
          <h2 className="text-xl font-semibold text-gray-900">Warehouse Doors</h2>
        </div>
        <button
          onClick={() => setShowBlueprint(!showBlueprint)}
          className="flex items-center space-x-2 px-3 py-2 text-sm bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors"
        >
          <MapPin className="h-4 w-4" />
          <span>{showBlueprint ? 'Hide' : 'Show'} Blueprint</span>
        </button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="text-center">
          <div className="text-2xl font-bold text-gray-900">{doors.length}</div>
          <div className="text-sm text-gray-600">Total Doors</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-green-600">{activeDoors}</div>
          <div className="text-sm text-gray-600">Active</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-blue-600">{occupiedDoors}</div>
          <div className="text-sm text-gray-600">Occupied</div>
        </div>
      </div>

      {/* Blueprint View */}
      {showBlueprint && (
        <div className="mb-4 p-4 bg-gray-50 rounded-lg">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Warehouse Layout</h3>
          <div className="relative bg-white border-2 border-gray-200 rounded-lg h-64 overflow-hidden">
            {/* Simple warehouse layout representation */}
            <div className="absolute inset-0 p-4">
              {/* Loading Bay */}
              <div className="absolute top-2 left-2 w-20 h-16 bg-blue-100 border border-blue-300 rounded text-xs p-1">
                <div className="font-medium text-blue-800">Loading Bay</div>
                {doors.filter(d => d.location.zone === 'Loading Bay').map((door, idx) => (
                  <div key={door._id} className="flex items-center space-x-1 mt-1">
                    <div className={`w-2 h-2 rounded-full ${door.isOccupied ? 'bg-red-500' : 'bg-green-500'}`}></div>
                    <span className="text-xs">{door.name}</span>
                  </div>
                ))}
              </div>

              {/* Staging Area */}
              <div className="absolute top-2 right-2 w-20 h-16 bg-orange-100 border border-orange-300 rounded text-xs p-1">
                <div className="font-medium text-orange-800">Staging Area</div>
                {doors.filter(d => d.location.zone === 'Staging Area').map((door, idx) => (
                  <div key={door._id} className="flex items-center space-x-1 mt-1">
                    <div className={`w-2 h-2 rounded-full ${door.isOccupied ? 'bg-red-500' : 'bg-green-500'}`}></div>
                    <span className="text-xs">{door.name}</span>
                  </div>
                ))}
              </div>

              {/* Wrapping Zone */}
              <div className="absolute bottom-2 left-2 w-20 h-16 bg-purple-100 border border-purple-300 rounded text-xs p-1">
                <div className="font-medium text-purple-800">Wrapping Zone</div>
                {doors.filter(d => d.location.zone === 'Wrapping Zone').map((door, idx) => (
                  <div key={door._id} className="flex items-center space-x-1 mt-1">
                    <div className={`w-2 h-2 rounded-full ${door.isOccupied ? 'bg-red-500' : 'bg-green-500'}`}></div>
                    <span className="text-xs">{door.name}</span>
                  </div>
                ))}
              </div>

              {/* Outbound Area */}
              <div className="absolute bottom-2 right-2 w-20 h-16 bg-green-100 border border-green-300 rounded text-xs p-1">
                <div className="font-medium text-green-800">Outbound</div>
                {doors.filter(d => d.location.zone === 'Outbound Area').map((door, idx) => (
                  <div key={door._id} className="flex items-center space-x-1 mt-1">
                    <div className={`w-2 h-2 rounded-full ${door.isOccupied ? 'bg-red-500' : 'bg-green-500'}`}></div>
                    <span className="text-xs">{door.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Door List */}
      <div className="space-y-2 flex-1 overflow-y-auto min-h-0">
        {doors.map((door) => (
          <div
            key={door._id}
            className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:border-gray-300 transition-colors"
          >
            <div className="flex items-center space-x-3">
              {getStatusIcon(door.status)}
              <div>
                <div className="font-medium text-gray-900">{door.name}</div>
                <div className="text-sm text-gray-600">{door.location.zone}</div>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(door.status)}`}>
                {door.status}
              </span>
              <span className={`px-2 py-1 text-xs rounded-full ${getTypeColor(door.type)}`}>
                {door.type}
              </span>
              <div className="text-sm text-gray-600">
                {door.currentLoad}/{door.capacity}
              </div>
              {door.isOccupied && (
                <div className="flex items-center space-x-1 text-sm text-red-600">
                  <Activity className="h-3 w-3" />
                  <span>Occupied</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

