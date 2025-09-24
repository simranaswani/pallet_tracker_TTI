'use client';

import { useState, useEffect } from 'react';
import KPICards from './KPICards';
import PalletList from './PalletList';
import PerformanceChart from './PerformanceChart';
import BottleneckAlerts from './BottleneckAlerts';
import CVSimulator from './CVSimulator';
import WrapperKPIs from './WrapperKPIs';
import DoorsCard from './DoorsCard';
import { RefreshCw } from 'lucide-react';

interface KPIData {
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
  bottlenecks: any;
  transitionSuccessRate: number;
  failedEvents: number;
  trends: Array<{
    date: string;
    palletsProcessed: number;
    averageProcessingTime: number;
  }>;
}

export default function Dashboard() {
  const [kpiData, setKpiData] = useState<KPIData | null>(null);
  const [pallets, setPallets] = useState([]);
  const [wrappers, setWrappers] = useState([]);
  const [doors, setDoors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastRefresh, setLastRefresh] = useState(new Date());
  const [showCVSimulator, setShowCVSimulator] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'wrappers'>('overview');

  const fetchData = async () => {
    try {
      setLoading(true);
      const [kpiResponse, palletsResponse, wrappersResponse, doorsResponse] = await Promise.all([
        fetch('/api/kpis'),
        fetch('/api/pallets?limit=20'),
        fetch('/api/wrappers'),
        fetch('/api/doors'),
      ]);

      if (kpiResponse.ok) {
        const kpiData = await kpiResponse.json();
        setKpiData(kpiData);
      }

      if (palletsResponse.ok) {
        const palletsData = await palletsResponse.json();
        setPallets(palletsData.pallets);
      }

      if (wrappersResponse.ok) {
        const wrappersData = await wrappersResponse.json();
        setWrappers(wrappersData);
      }

      if (doorsResponse.ok) {
        const doorsData = await doorsResponse.json();
        setDoors(doorsData);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
      setLastRefresh(new Date());
    }
  };

  const handleCVEvent = async (palletId: string, event: any) => {
    try {
      // First, try to create the pallet if it doesn't exist
      const createResponse = await fetch('/api/pallets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ palletId, source: event.source }),
      });

      // Then add the event (whether pallet was created or already existed)
      const eventResponse = await fetch(`/api/pallets/${palletId}/event`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(event),
      });

      if (eventResponse.ok) {
        // Refresh data to show the new event
        fetchData();
      }
    } catch (error) {
      console.error('Error handling CV event:', error);
    }
  };

  useEffect(() => {
    fetchData();
    
    // Auto-refresh every 30 seconds
    const interval = setInterval(fetchData, 30000);
    
    return () => clearInterval(interval);
  }, []);

  if (loading && !kpiData) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Warehouse Dashboard</h1>
          <p className="text-gray-600 mt-1">
            Real-time pallet tracking and performance metrics
          </p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="text-sm text-gray-500">
            Last updated: {lastRefresh.toLocaleTimeString()}
          </div>
          {/* <button
            onClick={() => setShowCVSimulator(!showCVSimulator)}
            className="flex items-center space-x-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
          >
            <span>CV Simulator</span>
          </button> */}
          <button
            onClick={fetchData}
            disabled={loading}
            className="flex items-center space-x-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 transition-colors"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg w-fit">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'overview'
              ? 'bg-white text-gray-900 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Overview
        </button>
        <button
          onClick={() => setActiveTab('wrappers')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'wrappers'
              ? 'bg-white text-gray-900 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Wrapper KPIs
        </button>
      </div>

      {/* CV Simulator */}
      {showCVSimulator && (
        <CVSimulator onEventDetected={handleCVEvent} />
      )}

      {/* Tab Content */}
      {activeTab === 'overview' ? (
        <>
          {/* KPI Cards */}
          {kpiData && <KPICards data={kpiData} />}

          {/* Doors Card */}
          <DoorsCard doors={doors} />

          {/* Performance Chart */}
          {kpiData && <PerformanceChart trends={kpiData.trends} />}

          {/* Bottleneck Alerts */}
          {kpiData && <BottleneckAlerts bottlenecks={kpiData.bottlenecks} />}

          {/* Pallet List */}
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Pallets</h2>
            <PalletList pallets={pallets} onPalletUpdate={fetchData} />
          </div>
        </>
      ) : (
        /* Wrapper KPIs */
        <WrapperKPIs data={wrappers} />
      )}
    </div>
  );
}
