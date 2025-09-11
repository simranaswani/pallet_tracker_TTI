'use client';

import { AlertTriangle, Clock } from 'lucide-react';

interface BottleneckAlertsProps {
  bottlenecks: {
    unloading: Array<{ palletId: string; timeStuck: number }>;
    preStaging: Array<{ palletId: string; timeStuck: number }>;
    wrapping: Array<{ palletId: string; timeStuck: number }>;
    staging: Array<{ palletId: string; timeStuck: number }>;
  };
}

export default function BottleneckAlerts({ bottlenecks }: BottleneckAlertsProps) {
  const allBottlenecks = [
    ...bottlenecks.unloading.map(b => ({ ...b, stage: 'Unloading' })),
    ...bottlenecks.preStaging.map(b => ({ ...b, stage: 'Pre-Staging' })),
    ...bottlenecks.wrapping.map(b => ({ ...b, stage: 'Wrapping' })),
    ...bottlenecks.staging.map(b => ({ ...b, stage: 'Staging' })),
  ];

  if (allBottlenecks.length === 0) {
    return null;
  }

  return (
    <div className="card">
      <div className="flex items-center space-x-2 mb-4">
        <AlertTriangle className="h-5 w-5 text-orange-600" />
        <h3 className="text-lg font-semibold text-gray-900">Bottleneck Alerts</h3>
        <span className="px-2 py-1 bg-orange-100 text-orange-800 text-xs font-medium rounded-full">
          {allBottlenecks.length} alerts
        </span>
      </div>
      
      <div className="space-y-2">
        {allBottlenecks.map((bottleneck, index) => (
          <div
            key={index}
            className="flex items-center justify-between p-3 bg-orange-50 border border-orange-200 rounded-lg"
          >
            <div className="flex items-center space-x-3">
              <Clock className="h-4 w-4 text-orange-600" />
              <div>
                <span className="font-medium text-gray-900">{bottleneck.palletId}</span>
                <span className="text-sm text-gray-600 ml-2">in {bottleneck.stage}</span>
              </div>
            </div>
            <div className="text-sm text-orange-700 font-medium">
              {Math.round(bottleneck.timeStuck)} min
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
