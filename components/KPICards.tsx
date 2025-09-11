'use client';

import { Clock, Package, TrendingUp, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';

interface KPICardsProps {
  data: {
    averageTimes: {
      unloading: number;
      preStaging: number;
      wrapping: number;
      staging: number;
    };
    totalProcessingTime: number;
    palletsProcessedToday: number;
    palletsProcessedYesterday: number;
    pendingPallets: {
      Unloaded: number;
      'Pre-Staging': number;
      Wrapping: number;
      Staging: number;
    };
    transitionSuccessRate: number;
    failedEvents: number;
  };
}

export default function KPICards({ data }: KPICardsProps) {
  const kpiCards = [
    {
      title: 'Avg Processing Time',
      value: `${data.totalProcessingTime} min`,
      icon: Clock,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
    },
    {
      title: 'Pallets Today',
      value: data.palletsProcessedToday.toString(),
      icon: Package,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
    },
    {
      title: 'Success Rate',
      value: `${data.transitionSuccessRate}%`,
      icon: CheckCircle,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
    },
    {
      title: 'Failed Events',
      value: data.failedEvents.toString(),
      icon: XCircle,
      color: 'text-red-600',
      bgColor: 'bg-red-100',
    },
  ];

  const stageCards = [
    {
      title: 'Unloading',
      avgTime: data.averageTimes.unloading,
      pending: data.pendingPallets.Unloaded,
      color: 'text-gray-600',
      bgColor: 'bg-gray-100',
    },
    {
      title: 'Pre-Staging',
      avgTime: data.averageTimes.preStaging,
      pending: data.pendingPallets['Pre-Staging'],
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-100',
    },
    {
      title: 'Wrapping',
      avgTime: data.averageTimes.wrapping,
      pending: data.pendingPallets.Wrapping,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
    },
    {
      title: 'Staging',
      avgTime: data.averageTimes.staging,
      pending: data.pendingPallets.Staging,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Main KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <div key={index} className="card">
              <div className="flex items-center">
                <div className={`p-2 rounded-lg ${card.bgColor}`}>
                  <Icon className={`h-6 w-6 ${card.color}`} />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">{card.title}</p>
                  <p className="text-2xl font-bold text-gray-900">{card.value}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Stage Performance */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Stage Performance</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {stageCards.map((stage, index) => (
            <div key={index} className="p-4 border border-gray-200 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium text-gray-900">{stage.title}</h4>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${stage.bgColor} ${stage.color}`}>
                  {stage.pending} pending
                </span>
              </div>
              <div className="text-2xl font-bold text-gray-900">
                {stage.avgTime} min
              </div>
              <div className="text-sm text-gray-500">avg time</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
