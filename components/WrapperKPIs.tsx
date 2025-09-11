'use client';

import { useState, useEffect } from 'react';
import { Package, Clock, TrendingUp, AlertTriangle, CheckCircle, Users } from 'lucide-react';

interface WrapperData {
  wrapperId: string;
  name: string;
  status: 'Active' | 'Inactive' | 'Maintenance' | 'Offline';
  location: string;
  capacity: number;
  currentLoad: number;
  totalPalletsProcessed: number;
  totalOperatingTime: number;
  averageProcessingTime: number;
  efficiency: number;
  lastActivity: string;
}

interface WrapperKPIsProps {
  data: WrapperData[];
}

export default function WrapperKPIs({ data }: WrapperKPIsProps) {
  const [selectedWrapper, setSelectedWrapper] = useState<string | null>(null);

  // Calculate overall wrapper metrics
  const totalWrappers = data.length;
  const activeWrappers = data.filter(w => w.status === 'Active').length;
  const totalPalletsProcessed = data.reduce((sum, w) => sum + w.totalPalletsProcessed, 0);
  const averageEfficiency = data.length > 0 ? 
    Math.round(data.reduce((sum, w) => sum + w.efficiency, 0) / data.length) : 0;
  const totalCapacity = data.reduce((sum, w) => sum + w.capacity, 0);
  const currentUtilization = data.reduce((sum, w) => sum + w.currentLoad, 0);
  const utilizationRate = totalCapacity > 0 ? Math.round((currentUtilization / totalCapacity) * 100) : 0;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active':
        return 'bg-green-100 text-green-800';
      case 'Inactive':
        return 'bg-gray-100 text-gray-800';
      case 'Maintenance':
        return 'bg-yellow-100 text-yellow-800';
      case 'Offline':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getEfficiencyColor = (efficiency: number) => {
    if (efficiency >= 90) return 'text-green-600';
    if (efficiency >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="space-y-6">
      {/* Overall Wrapper KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card">
          <div className="flex items-center">
            <div className="p-2 rounded-lg bg-blue-100">
              <Package className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Wrappers</p>
              <p className="text-2xl font-bold text-gray-900">{totalWrappers}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-2 rounded-lg bg-green-100">
              <CheckCircle className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Active Wrappers</p>
              <p className="text-2xl font-bold text-gray-900">{activeWrappers}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-2 rounded-lg bg-purple-100">
              <TrendingUp className="h-6 w-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Pallets Processed</p>
              <p className="text-2xl font-bold text-gray-900">{totalPalletsProcessed}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-2 rounded-lg bg-orange-100">
              <Clock className="h-6 w-6 text-orange-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Avg Efficiency</p>
              <p className="text-2xl font-bold text-gray-900">{averageEfficiency}%</p>
            </div>
          </div>
        </div>
      </div>

      {/* Utilization Overview */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Wrapper Utilization Overview</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600">{totalCapacity}</div>
            <div className="text-sm text-gray-600">Total Capacity (pallets/hour)</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600">{currentUtilization}</div>
            <div className="text-sm text-gray-600">Current Load</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-purple-600">{utilizationRate}%</div>
            <div className="text-sm text-gray-600">Utilization Rate</div>
          </div>
        </div>
        
        {/* Utilization Bar */}
        <div className="mt-4">
          <div className="flex justify-between text-sm text-gray-600 mb-2">
            <span>Utilization</span>
            <span>{utilizationRate}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className={`h-2 rounded-full transition-all duration-300 ${
                utilizationRate >= 90 ? 'bg-red-500' :
                utilizationRate >= 70 ? 'bg-yellow-500' : 'bg-green-500'
              }`}
              style={{ width: `${Math.min(utilizationRate, 100)}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Individual Wrapper Details */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Wrapper Performance Details</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Wrapper
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Location
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Capacity
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Current Load
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Processed
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Efficiency
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Avg Time
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {data.map((wrapper) => (
                <tr 
                  key={wrapper.wrapperId}
                  className={`hover:bg-gray-50 cursor-pointer ${
                    selectedWrapper === wrapper.wrapperId ? 'bg-blue-50' : ''
                  }`}
                  onClick={() => setSelectedWrapper(
                    selectedWrapper === wrapper.wrapperId ? null : wrapper.wrapperId
                  )}
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <Package className="h-5 w-5 text-gray-400 mr-3" />
                      <div>
                        <div className="text-sm font-medium text-gray-900">{wrapper.name}</div>
                        <div className="text-sm text-gray-500">{wrapper.wrapperId}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(wrapper.status)}`}>
                      {wrapper.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {wrapper.location}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {wrapper.capacity}/hr
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="text-sm text-gray-900">{wrapper.currentLoad}</div>
                      <div className="ml-2 w-16 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-blue-500 h-2 rounded-full"
                          style={{ width: `${Math.min((wrapper.currentLoad / wrapper.capacity) * 100, 100)}%` }}
                        ></div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {wrapper.totalPalletsProcessed}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`text-sm font-medium ${getEfficiencyColor(wrapper.efficiency)}`}>
                      {wrapper.efficiency}%
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {wrapper.averageProcessingTime} min
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Wrapper Alerts */}
      <div className="card">
        <div className="flex items-center space-x-2 mb-4">
          <AlertTriangle className="h-5 w-5 text-orange-600" />
          <h3 className="text-lg font-semibold text-gray-900">Wrapper Alerts</h3>
        </div>
        <div className="space-y-2">
          {data.filter(w => w.efficiency < 70).map((wrapper) => (
            <div key={wrapper.wrapperId} className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-medium text-gray-900">{wrapper.name}</span>
                  <span className="text-sm text-gray-600 ml-2">Low efficiency: {wrapper.efficiency}%</span>
                </div>
                <span className="text-sm text-yellow-700">Needs attention</span>
              </div>
            </div>
          ))}
          {data.filter(w => w.status === 'Maintenance').map((wrapper) => (
            <div key={wrapper.wrapperId} className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-medium text-gray-900">{wrapper.name}</span>
                  <span className="text-sm text-gray-600 ml-2">Under maintenance</span>
                </div>
                <span className="text-sm text-blue-700">Maintenance mode</span>
              </div>
            </div>
          ))}
          {data.filter(w => w.status === 'Offline').map((wrapper) => (
            <div key={wrapper.wrapperId} className="p-3 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-medium text-gray-900">{wrapper.name}</span>
                  <span className="text-sm text-gray-600 ml-2">Offline</span>
                </div>
                <span className="text-sm text-red-700">Check connection</span>
              </div>
            </div>
          ))}
          {data.filter(w => w.efficiency >= 70 && w.status === 'Active').length === data.filter(w => w.status === 'Active').length && 
           data.filter(w => w.status === 'Active').length > 0 && (
            <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center">
                <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
                <span className="text-sm text-green-800">All active wrappers operating efficiently</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
