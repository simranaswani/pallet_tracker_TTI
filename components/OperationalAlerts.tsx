'use client';

import { useMemo, useState } from 'react';
import { AlertTriangle, Clock, MapPin, ChevronDown, ChevronRight } from 'lucide-react';

interface AlertItem {
  type: string;
  sensorId: string;
  site: string;
  duration: string;
  date: string;
  imageUrl?: string;
  zone?: string;
}

interface OperationalAlertsProps {
  alerts: AlertItem[];
}

export default function OperationalAlerts({ alerts }: OperationalAlertsProps) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const groups = useMemo(() => {
    const map = new Map<string, AlertItem[]>();
    alerts.forEach((a) => {
      const key = a.type;
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(a);
    });
    return Array.from(map.entries()).map(([type, items]) => ({ type, items }));
  }, [alerts]);

  const toggle = (type: string) => setExpanded((prev) => ({ ...prev, [type]: !prev[type] }));

  if (!alerts || alerts.length === 0) {
    return null;
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <AlertTriangle className="h-5 w-5 text-red-600" />
          <h2 className="text-xl font-semibold text-gray-900">Operational Alerts</h2>
        </div>
        <div className="text-sm text-gray-600">{alerts.length} total</div>
      </div>

      <div className="space-y-3">
        {groups.map((group) => (
          <div key={group.type} className="border border-gray-200 rounded-lg overflow-hidden">
            <button
              onClick={() => toggle(group.type)}
              className="w-full flex items-center justify-between px-3 py-2 bg-gray-50 hover:bg-gray-100"
            >
              <div className="flex items-center space-x-2">
                {expanded[group.type] ? (
                  <ChevronDown className="h-4 w-4 text-gray-600" />
                ) : (
                  <ChevronRight className="h-4 w-4 text-gray-600" />
                )}
                <div className="font-medium text-gray-900">{group.type}</div>
              </div>
              <div className="text-sm text-gray-600">{group.items.length} alerts</div>
            </button>

            {expanded[group.type] && (
              <div className="divide-y divide-gray-200">
                {group.items.map((a, idx) => (
                  <div key={`${a.sensorId}-${idx}`} className="flex items-center justify-between px-3 py-2">
                    <div className="flex items-center space-x-4">
                      {a.imageUrl && (
                        <a href={a.imageUrl} target="_blank" rel="noreferrer">
                          <img
                            src={a.imageUrl}
                            alt={`${a.type} - ${a.sensorId}`}
                            className="h-16 w-28 object-cover rounded-md border border-gray-200"
                            loading="lazy"
                            onError={(e) => {
                              const target = e.currentTarget as HTMLImageElement;
                              target.onerror = null;
                              target.src = '/alerts/placeholder.jpg';
                            }}
                          />
                        </a>
                      )}
                      <div>
                        <div className="text-sm text-gray-900 font-medium">{a.sensorId}</div>
                        <div className="flex items-center space-x-2 text-sm text-gray-600">
                          <MapPin className="h-4 w-4" />
                          <span>{a.site}</span>
                          {a.zone && (
                            <span className="px-2 py-0.5 text-xs rounded-full bg-gray-100 text-gray-700 border border-gray-200">{a.zone}</span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4 text-sm">
                      <div className="flex items-center space-x-1 text-gray-700">
                        <Clock className="h-4 w-4" />
                        <span>{a.duration}</span>
                      </div>
                      <div className="text-gray-500">{a.date}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}


