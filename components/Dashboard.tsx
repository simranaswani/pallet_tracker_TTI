'use client';

import { useState, useEffect, useMemo } from 'react';
import KPICards from './KPICards';
import PalletList from './PalletList';
import PerformanceChart from './PerformanceChart';
import BottleneckAlerts from './BottleneckAlerts';
import CVSimulator from './CVSimulator';
import WrapperKPIs from './WrapperKPIs';
import DoorsCard from './DoorsCard';
import { RefreshCw, Package, DoorOpen, Activity } from 'lucide-react';
import OperationalAlerts from './OperationalAlerts';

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
  const [selectedZone, setSelectedZone] = useState<string>('All');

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

  // Note: avoid early returns before hooks; render loading state conditionally below

  // Derive up to 4 zones from doors data
  const availableZones = useMemo(() => {
    const zones = Array.from(
      new Set(
        (doors as any[])
          .map((d) => (d && d.location ? d.location.zone : undefined))
          .filter(Boolean)
      )
    );
    return zones.slice(0, 4);
  }, [doors]);

  // Helper to determine a pallet's zone based on its latest event's door
  const palletZoneMap = useMemo(() => {
    const map = new Map<string, string>();
    (doors as any[]).forEach((d: any) => {
      if (d && d.doorId && d.location && d.location.zone) {
        map.set(d.doorId, d.location.zone);
      }
    });
    return map;
  }, [doors]);

  const getPalletZone = (pallet: any): string | undefined => {
    if (!pallet || !pallet.events || !Array.isArray(pallet.events)) return undefined;
    const lastEventWithDoor = [...pallet.events]
      .slice()
      .reverse()
      .find((e: any) => e && (e.doorId || e.doorName));
    if (lastEventWithDoor && lastEventWithDoor.doorId && palletZoneMap.has(lastEventWithDoor.doorId)) {
      return palletZoneMap.get(lastEventWithDoor.doorId);
    }
    return undefined;
  };

  const filteredDoors = useMemo(() => {
    if (selectedZone === 'All') return doors as any[];
    return (doors as any[]).filter((d: any) => d && d.location && d.location.zone === selectedZone);
  }, [doors, selectedZone]);

  const filteredPallets = useMemo(() => {
    if (selectedZone === 'All') return pallets as any[];
    return (pallets as any[]).filter((p: any) => getPalletZone(p) === selectedZone);
  }, [pallets, selectedZone, palletZoneMap]);

  // Compute basic per-zone metrics and a simple health score
  const zoneCards = useMemo(() => {
    const zones = (availableZones as string[]).slice(0, 4);
    const themeColors = ['blue', 'green', 'purple', 'orange'];
    return zones.map((zone, idx) => {
      const zoneDoors = (doors as any[]).filter((d: any) => d?.location?.zone === zone);
      const zonePallets = (pallets as any[]).filter((p: any) => getPalletZone(p) === zone);

      const totalDoors = zoneDoors.length;
      const activeDoors = zoneDoors.filter((d: any) => d?.status === 'Active').length;
      const occupiedDoors = zoneDoors.filter((d: any) => d?.isOccupied).length;

      const activeRatio = totalDoors > 0 ? activeDoors / totalDoors : 0;
      const occupiedRatio = totalDoors > 0 ? occupiedDoors / totalDoors : 0;
      const health = Math.round(100 * (0.6 * activeRatio + 0.4 * (1 - occupiedRatio)));

      let healthColor = 'text-green-600';
      if (health < 40) healthColor = 'text-red-600';
      else if (health < 70) healthColor = 'text-yellow-600';

      return {
        key: zone, // actual zone identifier
        label: `Zone ${idx + 1}`,
        theme: themeColors[idx % themeColors.length],
        activeDoors,
        occupiedDoors,
        palletCount: zonePallets.length,
        health,
        healthColor,
      };
    });
  }, [availableZones, doors, pallets, palletZoneMap]);

  return (
    loading && !kpiData ? (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    ) : (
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

      {/* Zones Overview */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-lg font-semibold text-gray-900">Zones</h2>
          <span className="text-sm text-gray-600">Select a zone to filter</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
          {/* All Zones card */}
          <button
            key="All"
            onClick={() => setSelectedZone('All')}
            className={`group text-left p-5 rounded-xl border shadow-sm transition-all ${
              selectedZone === 'All'
                ? 'border-primary-300 ring-2 ring-primary-200 bg-white'
                : 'border-gray-200 hover:border-gray-300 bg-white hover:shadow-md'
            }`}
          >
            <div className="flex items-start justify-between mb-3">
              <div>
                <div className="text-sm uppercase tracking-wide text-gray-500">All Zones</div>
                <div className="text-lg font-semibold text-gray-900">Overview</div>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2 text-gray-700">
                  <Package className="h-4 w-4" />
                  <span className="text-sm">Pallets</span>
                </div>
                <div className="text-sm font-medium text-gray-900">{(pallets as any[]).length}</div>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2 text-gray-700">
                  <DoorOpen className="h-4 w-4" />
                  <span className="text-sm">Active</span>
                </div>
                <div className="text-sm font-medium text-gray-900">{(doors as any[]).filter((d: any) => d?.status === 'Active').length}</div>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2 text-gray-700">
                  <Activity className="h-4 w-4" />
                  <span className="text-sm">Occupied</span>
                </div>
                <div className="text-sm font-medium text-gray-900">{(doors as any[]).filter((d: any) => d?.isOccupied).length}</div>
              </div>
            </div>
          </button>

          {zoneCards.map((z) => (
            <button
              key={z.key}
              onClick={() => setSelectedZone(z.key)}
              className={`group relative text-left p-5 rounded-xl border shadow-sm transition-all ${(() => {
                const selected = selectedZone === z.key;
                switch (z.theme) {
                  case 'blue':
                    return selected ? 'border-blue-300 ring-2 ring-blue-200 bg-blue-50' : 'border-blue-200 bg-blue-50 hover:border-blue-300 hover:shadow-md';
                  case 'green':
                    return selected ? 'border-green-300 ring-2 ring-green-200 bg-green-50' : 'border-green-200 bg-green-50 hover:border-green-300 hover:shadow-md';
                  case 'purple':
                    return selected ? 'border-purple-300 ring-2 ring-purple-200 bg-purple-50' : 'border-purple-200 bg-purple-50 hover:border-purple-300 hover:shadow-md';
                  case 'orange':
                    return selected ? 'border-orange-300 ring-2 ring-orange-200 bg-orange-50' : 'border-orange-200 bg-orange-50 hover:border-orange-300 hover:shadow-md';
                  default:
                    return selected ? 'border-primary-300 ring-2 ring-primary-200 bg-white' : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-md';
                }
              })()}`}
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="text-2xl font-bold text-gray-900">{z.label}</div>
                  <div className="text-sm font-medium text-gray-700">Health</div>
                </div>
                <div className="text-right">
                  <div className={`text-sm font-semibold ${z.healthColor}`}>{z.health}%</div>
                  <div className="mt-1 h-2 w-24 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${z.health < 40 ? 'bg-red-500' : z.health < 70 ? 'bg-yellow-500' : 'bg-green-500'}`}
                      style={{ width: `${z.health}%` }}
                    />
                  </div>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 text-gray-700">
                    <Package className="h-4 w-4" />
                    <span className="text-sm">Pallets</span>
                  </div>
                  <div className="text-sm font-medium text-gray-900">{z.palletCount}</div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 text-gray-700">
                    <DoorOpen className="h-4 w-4" />
                    <span className="text-sm">Active</span>
                  </div>
                  <div className="text-sm font-medium text-gray-900">{z.activeDoors}</div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 text-gray-700">
                    <Activity className="h-4 w-4" />
                    <span className="text-sm">Occupied</span>
                  </div>
                  <div className="text-sm font-medium text-gray-900">{z.occupiedDoors}</div>
                </div>
              </div>
              {selectedZone === z.key && (
                <div className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-primary-500" />
              )}
            </button>
          ))}
        </div>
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

          {/* Doors + Performance side-by-side */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <DoorsCard doors={filteredDoors} />
            {kpiData && <PerformanceChart trends={kpiData.trends} />}
          </div>

          {/* Bottleneck Alerts */}
          {kpiData && <BottleneckAlerts bottlenecks={kpiData.bottlenecks} />}

          {/* Operational Alerts (grouped) */}
          <OperationalAlerts
            alerts={[
              // Zone mapping provided by user
              // Zone 1: 10_20_208_103sensor0, 10_20_208_103sensor3
              // Zone 2: 10_20_208_102_sensor2, 10_20_208_102_sensor1
              // Zone 3: (none)
              // Zone 4: 10_20_208_224
              { type: 'Idle Wrapper For >15 Mins', sensorId: '10_20_208_102_sensor1', site: 'Greenville', duration: '47 mins', date: 'Sep 28, 2025', imageUrl: '/alerts/10_20_208_102_sensor1.jpg', zone: 'Zone 2' },
              { type: 'Idle Wrapper For >15 Mins', sensorId: '10_20_208_224', site: 'Greenville', duration: '44 mins', date: 'Sep 28, 2025', imageUrl: 'https://picsum.photos/seed/aw2/160/90', zone: 'Zone 4' },
              { type: 'Unattended Pallet On Wrapper For >10 Mins', sensorId: '10_20_208_102_sensor1', site: 'Greenville', duration: '57 mins', date: 'Sep 28, 2025', imageUrl: 'https://picsum.photos/seed/aw3/160/90', zone: 'Zone 2' },
              { type: 'Idle Wrapper For >15 Mins', sensorId: '10_20_208_102_sensor1', site: 'Greenville', duration: '60 mins', date: 'Sep 28, 2025', imageUrl: 'https://picsum.photos/seed/aw4/160/90', zone: 'Zone 2' },
              { type: 'Unattended Pallet On Wrapper For >10 Mins', sensorId: '10_20_208_103sensor0', site: 'Greenville', duration: '13 mins 12 sec', date: 'Sep 28, 2025', imageUrl: 'https://picsum.photos/seed/aw5/160/90', zone: 'Zone 1' },
              { type: 'Unattended Pallet On Wrapper For >10 Mins', sensorId: '10_20_208_103sensor3', site: 'Greenville', duration: '12 mins 31 sec', date: 'Sep 28, 2025', imageUrl: 'https://picsum.photos/seed/aw6/160/90', zone: 'Zone 1' },
            ]}
          />

          {/* Pallet List */}
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Pallets</h2>
            <PalletList pallets={filteredPallets} onPalletUpdate={fetchData} />
          </div>
        </>
      ) : (
        /* Wrapper KPIs */
        <WrapperKPIs data={wrappers} />
      )}
    </div>
    )
  );
}
