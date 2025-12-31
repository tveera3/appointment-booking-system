import { useState, useEffect } from 'react';
import api from '@/lib/api';
import { Calendar, Clock, Bell, CheckCircle, AlertCircle, Loader2, Building, MapPin, User, Info } from 'lucide-react';

interface Setting {
  id: string;
  setting_key: string;
  setting_value: string;
  description: string;
  business_id: string | null;
  location_id: string | null;
  service_provider_id: string | null;
  business_name: string | null;
  location_name: string | null;
  provider_name: string | null;
  updated_at: string;
}

export const SystemSettings = () => {
  const [settings, setSettings] = useState<Setting[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Dropdowns data
  const [businesses, setBusinesses] = useState<any[]>([]);
  const [locations, setLocations] = useState<any[]>([]);
  const [providers, setProviders] = useState<any[]>([]);

  // Selected filters/scope
  const [selectedBusiness, setSelectedBusiness] = useState<string>('');
  const [selectedLocation, setSelectedLocation] = useState<string>('');
  const [selectedProvider, setSelectedProvider] = useState<string>('');

  // Form values
  const [maxBookingDaysAhead, setMaxBookingDaysAhead] = useState('90');
  const [minBookingHoursAhead, setMinBookingHoursAhead] = useState('1');
  const [autoConfirmHours, setAutoConfirmHours] = useState('1');
  const [reminderHours, setReminderHours] = useState('1');

  useEffect(() => {
    fetchBusinesses();
    fetchSettings();
  }, []);

  useEffect(() => {
    if (selectedBusiness) {
      fetchLocations(selectedBusiness);
    } else {
      setLocations([]);
      setSelectedLocation('');
    }
  }, [selectedBusiness]);

  useEffect(() => {
    if (selectedLocation) {
      fetchProviders(selectedLocation);
    } else {
      setProviders([]);
      setSelectedProvider('');
    }
  }, [selectedLocation]);

  useEffect(() => {
    fetchSettings();
  }, [selectedBusiness, selectedLocation, selectedProvider]);

  const fetchBusinesses = async () => {
    try {
      const response = await api.get('/admin/businesses');
      if (response.data.success) {
        setBusinesses(response.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch businesses:', err);
    }
  };

  const fetchLocations = async (businessId: string) => {
    try {
      const response = await api.get('/locations', {
        params: { businessId },
      });
      if (response.data.success) {
        setLocations(response.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch locations:', err);
    }
  };

  const fetchProviders = async (locationId: string) => {
    try {
      const response = await api.get(`/locations/${locationId}/providers`);
      if (response.data.success) {
        setProviders(response.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch providers:', err);
    }
  };

  const fetchSettings = async () => {
    setLoading(true);
    setError('');
    try {
      const params: any = {};
      if (selectedBusiness) params.businessId = selectedBusiness;
      if (selectedLocation) params.locationId = selectedLocation;
      if (selectedProvider) params.serviceProviderId = selectedProvider;

      const response = await api.get('/settings', { params });
      if (response.data.success) {
        const settingsData = response.data.data;
        setSettings(settingsData);

        // Find the most specific setting for each key
        const getSettingValue = (key: string) => {
          const keySettings = settingsData.filter((s: Setting) => s.setting_key === key);
          
          if (keySettings.length === 0) return null;
          
          const providerSetting = keySettings.find((s: Setting) => 
            s.service_provider_id === selectedProvider && selectedProvider
          );
          if (providerSetting) return providerSetting.setting_value;
          
          const locationSetting = keySettings.find((s: Setting) => 
            s.location_id === selectedLocation && selectedLocation && !s.service_provider_id
          );
          if (locationSetting) return locationSetting.setting_value;
          
          const businessSetting = keySettings.find((s: Setting) => 
            s.business_id === selectedBusiness && selectedBusiness && !s.location_id && !s.service_provider_id
          );
          if (businessSetting) return businessSetting.setting_value;
          
          const globalSetting = keySettings.find((s: Setting) => 
            !s.business_id && !s.location_id && !s.service_provider_id
          );
          return globalSetting?.setting_value || null;
        };

        setMaxBookingDaysAhead(getSettingValue('max_booking_days_ahead') || '90');
        setMinBookingHoursAhead(getSettingValue('min_booking_hours_ahead') || '1');
        setAutoConfirmHours(getSettingValue('auto_confirm_hours') || '1');
        setReminderHours(getSettingValue('reminder_hours') || '1');
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  const upsertSetting = async (key: string, value: string) => {
    try {
      const payload: any = { value };
      if (selectedBusiness) payload.businessId = selectedBusiness;
      if (selectedLocation) payload.locationId = selectedLocation;
      if (selectedProvider) payload.serviceProviderId = selectedProvider;

      const response = await api.put(`/settings/${key}`, payload);
      return response.data.success;
    } catch (err: any) {
      throw new Error(err.response?.data?.error || `Failed to update ${key}`);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccessMessage('');

    try {
      await upsertSetting('max_booking_days_ahead', maxBookingDaysAhead);
      await upsertSetting('min_booking_hours_ahead', minBookingHoursAhead);
      await upsertSetting('auto_confirm_hours', autoConfirmHours);
      await upsertSetting('reminder_hours', reminderHours);

      setSuccessMessage('All settings saved successfully!');
      fetchSettings();

      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setSelectedBusiness('');
    setSelectedLocation('');
    setSelectedProvider('');
    fetchSettings();
  };

  const getScopeDescription = () => {
    if (selectedProvider) {
      const provider = providers.find(p => p.id === selectedProvider);
      return `Provider: ${provider?.first_name} ${provider?.last_name}`;
    }
    if (selectedLocation) {
      const location = locations.find(l => l.id === selectedLocation);
      return `Location: ${location?.name}`;
    }
    if (selectedBusiness) {
      const business = businesses.find(b => b.id === selectedBusiness);
      return `Business: ${business?.name}`;
    }
    return 'Global Defaults (applies to all)';
  };

  if (loading && settings.length === 0) {
    return (
      <div className="text-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary-500 mx-auto" />
        <p className="mt-2 text-gray-600">Loading settings...</p>
      </div>
    );
  }

  return (
    <div>
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6 flex items-center">
          <AlertCircle className="w-5 h-5 mr-2 flex-shrink-0" />
          {error}
        </div>
      )}

      {successMessage && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded mb-6 flex items-center">
          <CheckCircle className="w-5 h-5 mr-2 flex-shrink-0" />
          {successMessage}
        </div>
      )}

      {/* Scope Selection */}
      <div className="card p-6 mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Settings Scope</h3>
        <p className="text-sm text-gray-600 mb-4">
          Select the level at which you want to configure settings. More specific settings override general ones.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label htmlFor="businessOwner" className="block text-sm font-medium text-gray-700 mb-1 flex items-center space-x-1">
              <Building className="w-4 h-4" />
              <span>Business</span>
            </label>
            <select
              id="businessOwner"
              value={selectedBusiness}
              onChange={(e) => {
                setSelectedBusiness(e.target.value);
                setSelectedLocation('');
                setSelectedProvider('');
              }}
              className="input"
            >
              <option value="">Global (All Businesses)</option>
              {businesses.map((business) => (
                <option key={business.id} value={business.id}>
                  {business.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-1 flex items-center space-x-1">
              <MapPin className="w-4 h-4" />
              <span>Location</span>
            </label>
            <select
              id="location"
              value={selectedLocation}
              onChange={(e) => {
                setSelectedLocation(e.target.value);
                setSelectedProvider('');
              }}
              disabled={!selectedBusiness}
              className="input disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <option value="">All Locations</option>
              {locations.map((location) => (
                <option key={location.id} value={location.id}>
                  {location.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="provider" className="block text-sm font-medium text-gray-700 mb-1 flex items-center space-x-1">
              <User className="w-4 h-4" />
              <span>Service Provider</span>
            </label>
            <select
              id="provider"
              value={selectedProvider}
              onChange={(e) => setSelectedProvider(e.target.value)}
              disabled={!selectedLocation}
              className="input disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <option value="">All Providers</option>
              {providers.map((provider) => (
                <option key={provider.id} value={provider.id}>
                  {provider.first_name} {provider.last_name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 flex items-center space-x-2">
          <Info className="w-5 h-5 text-blue-600 flex-shrink-0" />
          <div className="text-sm text-blue-900">
            <strong>Current Scope:</strong> {getScopeDescription()}
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Booking Window Settings */}
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
            <Calendar className="w-5 h-5 text-primary-600" />
            <span>Booking Window</span>
          </h3>

          <div className="space-y-4">
            <div>
              <label htmlFor="maxBookingDaysAhead" className="block text-sm font-medium text-gray-700 mb-1">
                Maximum Booking Days Ahead
              </label>
              <div className="flex items-center space-x-3">
                <input
                  type="number"
                  id="maxBookingDaysAhead"
                  value={maxBookingDaysAhead}
                  onChange={(e) => setMaxBookingDaysAhead(e.target.value)}
                  min="1"
                  max="365"
                  className="input flex-1"
                  required
                />
                <span className="text-sm text-gray-500 whitespace-nowrap">days</span>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Maximum number of days in advance that appointments can be booked
              </p>
            </div>

            <div>
              <label htmlFor="minBookingHoursAhead" className="block text-sm font-medium text-gray-700 mb-1">
                Minimum Booking Hours Ahead
              </label>
              <div className="flex items-center space-x-3">
                <input
                  type="number"
                  id="minBookingHoursAhead"
                  value={minBookingHoursAhead}
                  onChange={(e) => setMinBookingHoursAhead(e.target.value)}
                  min="0"
                  max="168"
                  className="input flex-1"
                  required
                />
                <span className="text-sm text-gray-500 whitespace-nowrap">hours</span>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Minimum number of hours in advance that appointments must be booked
              </p>
            </div>
          </div>
        </div>

        {/* Scheduler Settings */}
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
            <Clock className="w-5 h-5 text-primary-600" />
            <span>Automated Scheduler</span>
          </h3>

          <div className="space-y-4">
            <div>
              <label htmlFor="autoConfirmHours" className="block text-sm font-medium text-gray-700 mb-1">
                Auto-Confirm Hours Before Appointment
              </label>
              <div className="flex items-center space-x-3">
                <input
                  type="number"
                  id="autoConfirmHours"
                  value={autoConfirmHours}
                  onChange={(e) => setAutoConfirmHours(e.target.value)}
                  min="0"
                  max="168"
                  className="input flex-1"
                  required
                />
                <span className="text-sm text-gray-500 whitespace-nowrap">hours</span>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Hours before appointment to auto-confirm if pending
              </p>
            </div>

            <div>
              <label htmlFor="reminderHours" className="block text-sm font-medium text-gray-700 mb-1">
                Reminder Hours Before Appointment
              </label>
              <div className="flex items-center space-x-3">
                <input
                  type="number"
                  id="reminderHours"
                  value={reminderHours}
                  onChange={(e) => setReminderHours(e.target.value)}
                  min="0"
                  max="168"
                  className="input flex-1"
                  required
                />
                <span className="text-sm text-gray-500 whitespace-nowrap">hours</span>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Hours before appointment to send reminder notification
              </p>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end space-x-3">
          <button
            type="button"
            onClick={handleReset}
            className="btn btn-secondary"
            disabled={saving}
          >
            Reset Scope
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={saving}
          >
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              `Save Settings for ${getScopeDescription()}`
            )}
          </button>
        </div>
      </form>

      {/* Info Box */}
      <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start space-x-3">
          <Bell className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
          <div>
            <h4 className="font-semibold text-blue-900 mb-1">Hierarchical Settings</h4>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• <strong>Priority:</strong> Provider &gt; Location &gt; Business &gt; Global</li>
              <li>• <strong>Override:</strong> More specific settings override general ones</li>
              <li>• <strong>Inheritance:</strong> Unset values inherit from parent level</li>
              <li>• Changes take effect immediately for new bookings</li>
              <li>• Existing appointments are not affected</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

