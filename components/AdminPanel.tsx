'use client';

import { useState, useEffect } from 'react';
import { Settings, Save, RefreshCw } from 'lucide-react';

interface Config {
  maxUnloadingTime: number;
  maxPreStagingTime: number;
  maxWrappingTime: number;
  maxStagingTime: number;
}

export default function AdminPanel() {
  const [config, setConfig] = useState<Config>({
    maxUnloadingTime: 30,
    maxPreStagingTime: 45,
    maxWrappingTime: 20,
    maxStagingTime: 15,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchConfig();
  }, []);

  const fetchConfig = async () => {
    try {
      const response = await fetch('/api/config');
      if (response.ok) {
        const data = await response.json();
        setConfig({
          maxUnloadingTime: data.maxUnloadingTime || 30,
          maxPreStagingTime: data.maxPreStagingTime || 45,
          maxWrappingTime: data.maxWrappingTime || 20,
          maxStagingTime: data.maxStagingTime || 15,
        });
      }
    } catch (error) {
      console.error('Error fetching config:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage('');

    try {
      const updates = [
        { key: 'maxUnloadingTime', value: config.maxUnloadingTime, description: 'Maximum time allowed in Unloading stage (minutes)' },
        { key: 'maxPreStagingTime', value: config.maxPreStagingTime, description: 'Maximum time allowed in Pre-Staging stage (minutes)' },
        { key: 'maxWrappingTime', value: config.maxWrappingTime, description: 'Maximum time allowed in Wrapping stage (minutes)' },
        { key: 'maxStagingTime', value: config.maxStagingTime, description: 'Maximum time allowed in Staging stage (minutes)' },
      ];

      const promises = updates.map(update =>
        fetch('/api/config', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(update),
        })
      );

      await Promise.all(promises);
      setMessage('Configuration saved successfully!');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage('Error saving configuration');
      console.error('Error saving config:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleInputChange = (key: keyof Config, value: number) => {
    setConfig(prev => ({
      ...prev,
      [key]: Math.max(0, value),
    }));
  };

  if (loading) {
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
          <h1 className="text-3xl font-bold text-gray-900">Admin Panel</h1>
          <p className="text-gray-600 mt-1">
            Configure KPI thresholds and system settings
          </p>
        </div>
        <button
          onClick={fetchConfig}
          className="flex items-center space-x-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
        >
          <RefreshCw className="h-4 w-4" />
          <span>Refresh</span>
        </button>
      </div>

      {/* Configuration Form */}
      <div className="card">
        <div className="flex items-center space-x-2 mb-6">
          <Settings className="h-5 w-5 text-primary-600" />
          <h2 className="text-xl font-semibold text-gray-900">KPI Thresholds</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="maxUnloadingTime" className="block text-sm font-medium text-gray-700 mb-2">
              Max Unloading Time (minutes)
            </label>
            <input
              type="number"
              id="maxUnloadingTime"
              value={config.maxUnloadingTime}
              onChange={(e) => handleInputChange('maxUnloadingTime', parseInt(e.target.value) || 0)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              min="0"
            />
            <p className="text-xs text-gray-500 mt-1">
              Pallets stuck longer than this will trigger bottleneck alerts
            </p>
          </div>

          <div>
            <label htmlFor="maxPreStagingTime" className="block text-sm font-medium text-gray-700 mb-2">
              Max Pre-Staging Time (minutes)
            </label>
            <input
              type="number"
              id="maxPreStagingTime"
              value={config.maxPreStagingTime}
              onChange={(e) => handleInputChange('maxPreStagingTime', parseInt(e.target.value) || 0)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              min="0"
            />
            <p className="text-xs text-gray-500 mt-1">
              Pallets stuck longer than this will trigger bottleneck alerts
            </p>
          </div>

          <div>
            <label htmlFor="maxWrappingTime" className="block text-sm font-medium text-gray-700 mb-2">
              Max Wrapping Time (minutes)
            </label>
            <input
              type="number"
              id="maxWrappingTime"
              value={config.maxWrappingTime}
              onChange={(e) => handleInputChange('maxWrappingTime', parseInt(e.target.value) || 0)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              min="0"
            />
            <p className="text-xs text-gray-500 mt-1">
              Pallets stuck longer than this will trigger bottleneck alerts
            </p>
          </div>

          <div>
            <label htmlFor="maxStagingTime" className="block text-sm font-medium text-gray-700 mb-2">
              Max Staging Time (minutes)
            </label>
            <input
              type="number"
              id="maxStagingTime"
              value={config.maxStagingTime}
              onChange={(e) => handleInputChange('maxStagingTime', parseInt(e.target.value) || 0)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              min="0"
            />
            <p className="text-xs text-gray-500 mt-1">
              Pallets stuck longer than this will trigger bottleneck alerts
            </p>
          </div>
        </div>

        {/* Save Button */}
        <div className="mt-6 flex items-center justify-between">
          {message && (
            <div className={`text-sm ${message.includes('success') ? 'text-green-600' : 'text-red-600'}`}>
              {message}
            </div>
          )}
          <div className="ml-auto">
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex items-center space-x-2 px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 transition-colors"
            >
              <Save className="h-4 w-4" />
              <span>{saving ? 'Saving...' : 'Save Configuration'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* System Information */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">System Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-gray-600">Database:</span>
            <span className="ml-2 font-medium">MongoDB Atlas</span>
          </div>
          <div>
            <span className="text-gray-600">API Version:</span>
            <span className="ml-2 font-medium">v1.0.0</span>
          </div>
          <div>
            <span className="text-gray-600">Auto-refresh:</span>
            <span className="ml-2 font-medium">30 seconds</span>
          </div>
          <div>
            <span className="text-gray-600">Last Updated:</span>
            <span className="ml-2 font-medium">{new Date().toLocaleString()}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
