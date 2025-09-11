'use client';

import { useState, useEffect } from 'react';
import { Camera, Play, Pause, Square, Zap } from 'lucide-react';

interface CVSimulatorProps {
  onEventDetected: (palletId: string, event: any) => void;
}

export default function CVSimulator({ onEventDetected }: CVSimulatorProps) {
  const [isRunning, setIsRunning] = useState(false);
  const [currentPallet, setCurrentPallet] = useState<string | null>(null);
  const [detectionCount, setDetectionCount] = useState(0);

  const cameras = [
    { id: 'camera_1', name: 'Unloading Zone', stage: 'Unloaded' },
    { id: 'camera_2', name: 'Pre-Staging Area', stage: 'Pre-Staging' },
    { id: 'camera_3', name: 'Wrapping Station', stage: 'Wrapping' },
    { id: 'camera_4', name: 'Final Staging', stage: 'Staging' },
  ];

  const simulateDetection = () => {
    if (!isRunning) return;

    // Simulate pallet detection
    const palletId = `PALLET${String(Math.floor(Math.random() * 1000) + 1).padStart(3, '0')}`;
    const camera = cameras[Math.floor(Math.random() * cameras.length)];
    const confidence = 0.85 + Math.random() * 0.15; // 85-100% confidence

    const event = {
      type: camera.stage,
      source: camera.id,
      confidence,
      notes: `CV detected by ${camera.name}`,
      boundingBox: {
        x: Math.floor(Math.random() * 200),
        y: Math.floor(Math.random() * 200),
        width: 100 + Math.floor(Math.random() * 50),
        height: 100 + Math.floor(Math.random() * 50),
      }
    };

    setCurrentPallet(palletId);
    setDetectionCount(prev => prev + 1);
    onEventDetected(palletId, event);

    // Simulate next detection in 3-8 seconds
    const nextDelay = 3000 + Math.random() * 5000;
    setTimeout(simulateDetection, nextDelay);
  };

  useEffect(() => {
    if (isRunning) {
      simulateDetection();
    }
  }, [isRunning]);

  const startSimulation = () => {
    setIsRunning(true);
    setDetectionCount(0);
  };

  const stopSimulation = () => {
    setIsRunning(false);
    setCurrentPallet(null);
  };

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <Camera className="h-5 w-5 text-primary-600" />
          <h3 className="text-lg font-semibold text-gray-900">CV System Simulator</h3>
        </div>
        <div className="flex items-center space-x-2">
          <span className="text-sm text-gray-600">
            Detections: {detectionCount}
          </span>
          {currentPallet && (
            <span className="text-sm text-primary-600 font-medium">
              Current: {currentPallet}
            </span>
          )}
        </div>
      </div>

      <div className="space-y-4">
        {/* Camera Status */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {cameras.map((camera) => (
            <div
              key={camera.id}
              className={`p-3 rounded-lg border-2 transition-colors ${
                isRunning && currentPallet
                  ? 'border-primary-200 bg-primary-50'
                  : 'border-gray-200 bg-gray-50'
              }`}
            >
              <div className="flex items-center space-x-2">
                <div className={`w-2 h-2 rounded-full ${
                  isRunning ? 'bg-green-500 animate-pulse' : 'bg-gray-400'
                }`} />
                <span className="text-xs font-medium text-gray-700">
                  {camera.name}
                </span>
              </div>
              <div className="text-xs text-gray-500 mt-1">
                {camera.stage}
              </div>
            </div>
          ))}
        </div>

        {/* Controls */}
        <div className="flex items-center space-x-3">
          {!isRunning ? (
            <button
              onClick={startSimulation}
              className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              <Play className="h-4 w-4" />
              <span>Start CV Simulation</span>
            </button>
          ) : (
            <button
              onClick={stopSimulation}
              className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              <Square className="h-4 w-4" />
              <span>Stop Simulation</span>
            </button>
          )}

          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <Zap className="h-4 w-4" />
            <span>
              {isRunning ? 'Simulating real-time CV detection...' : 'CV system ready'}
            </span>
          </div>
        </div>

        {/* Simulation Info */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
          <div className="text-sm text-blue-800">
            <strong>Simulation Mode:</strong> This simulates how the Computer Vision system would detect pallets
            at different stages and automatically trigger API calls to update the backend.
          </div>
        </div>
      </div>
    </div>
  );
}
