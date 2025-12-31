import { useState, useEffect, useRef } from 'react';
import api from '@/lib/api';
import { MapPin, Edit2, Trash2, X, ChevronDown, Check } from 'lucide-react';

export const LocationsList = () => {
  const [locations, setLocations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingLocation, setEditingLocation] = useState<any | null>(null);
  const [editForm, setEditForm] = useState({
    name: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    phone: '',
  });
  const [selectedBusinessIds, setSelectedBusinessIds] = useState<string[]>([]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [businesses, setBusinesses] = useState<any[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchLocations();
    fetchBusinesses();

    // Listen for refresh events
    const handleRefresh = () => fetchLocations();
    window.addEventListener('refreshLocations', handleRefresh);
    return () => window.removeEventListener('refreshLocations', handleRefresh);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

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

  const fetchLocations = async () => {
    try {
      setLoading(true);
      const response = await api.get('/locations');
      if (response.data.success) {
        setLocations(response.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch locations:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (location: any) => {
    setEditingLocation(location);
    setEditForm({
      name: location.name,
      address: location.address,
      city: location.city,
      state: location.state,
      zipCode: location.zip_code,
      phone: location.phone || '',
    });
    // Set selected business IDs from the location's business_ids array
    setSelectedBusinessIds(location.business_ids || []);
    setError('');
  };

  const handleBusinessToggle = (businessId: string) => {
    setSelectedBusinessIds(prev =>
      prev.includes(businessId)
        ? prev.filter(id => id !== businessId)
        : [...prev, businessId]
    );
  };

  const handleUpdate = async () => {
    if (!editingLocation) return;
    
    if (selectedBusinessIds.length === 0) {
      setError('Please select at least one business');
      return;
    }
    
    try {
      setSaving(true);
      setError('');
      await api.put(`/locations/${editingLocation.id}`, {
        ...editForm,
        businessIds: selectedBusinessIds,
      });
      setEditingLocation(null);
      setSelectedBusinessIds([]);
      fetchLocations();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to update location');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete "${name}"? This action cannot be undone.`)) return;

    try {
      await api.delete(`/locations/${id}`);
      fetchLocations();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to delete location');
    }
  };

  if (loading) {
    return <div className="card"><p className="text-gray-600">Loading locations...</p></div>;
  }

  return (
    <div className="card">
      <h2 className="text-xl font-bold text-gray-900 mb-6">Locations List</h2>

      {locations.length === 0 ? (
        <div className="text-center py-8">
          <MapPin className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600">No locations yet. Create one above!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {locations.map((location) => (
            <div key={location.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-start space-x-3 flex-1">
                  <MapPin className="w-5 h-5 text-primary-600 mt-1 flex-shrink-0" />
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900 mb-1">{location.name}</h3>
                    {location.business_owner_name && (
                      <p className="text-xs text-gray-500 mb-2">
                        🏢 {location.business_owner_name}
                      </p>
                    )}
                    <p className="text-sm text-gray-600">
                      {location.address}
                      <br />
                      {location.city}, {location.state} {location.zip_code}
                    </p>
                    {location.phone && (
                      <p className="text-sm text-gray-600 mt-2">
                        📞 {location.phone}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex flex-col space-y-2 ml-2">
                  <button
                    onClick={() => handleEdit(location)}
                    className="text-blue-600 hover:text-blue-900"
                    title="Edit location"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(location.id, location.name)}
                    className="text-red-600 hover:text-red-900"
                    title="Delete location"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit Modal */}
      {editingLocation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-lg w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-gray-900">Edit Location</h3>
              <button
                onClick={() => setEditingLocation(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
                {error}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Location Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  className="input"
                  placeholder="e.g., Downtown Service Center"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Street Address <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={editForm.address}
                  onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                  className="input"
                  placeholder="123 Main Street"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    City <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={editForm.city}
                    onChange={(e) => setEditForm({ ...editForm, city: e.target.value })}
                    className="input"
                    placeholder="San Francisco"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    State <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={editForm.state}
                    onChange={(e) => setEditForm({ ...editForm, state: e.target.value })}
                    className="input"
                    placeholder="CA"
                    maxLength={2}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    ZIP <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={editForm.zipCode}
                    onChange={(e) => setEditForm({ ...editForm, zipCode: e.target.value })}
                    className="input"
                    placeholder="94102"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone
                </label>
                <input
                  type="text"
                  value={editForm.phone}
                  onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                  className="input"
                  placeholder="+1 (555) 123-4567"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Associated Businesses <span className="text-red-500">*</span>
                </label>
                <div className="relative" ref={dropdownRef}>
                  {/* Dropdown Button */}
                  <button
                    type="button"
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    className="w-full input flex items-center justify-between cursor-pointer hover:border-primary-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-500"
                  >
                    <span className={selectedBusinessIds.length === 0 ? 'text-gray-400' : 'text-gray-900'}>
                      {selectedBusinessIds.length === 0
                        ? 'Select businesses...'
                        : `${selectedBusinessIds.length} business${selectedBusinessIds.length > 1 ? 'es' : ''} selected`}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-gray-400 transition-transform ${
                        isDropdownOpen ? 'transform rotate-180' : ''
                      }`}
                    />
                  </button>

                  {/* Dropdown Menu */}
                  {isDropdownOpen && (
                    <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                      {businesses.map((business) => (
                        <label
                          key={business.id}
                          className="flex items-center space-x-3 px-4 py-2 hover:bg-gray-50 cursor-pointer transition-colors"
                        >
                          <div className="flex items-center justify-center w-5 h-5">
                            {selectedBusinessIds.includes(business.id) ? (
                              <div className="w-5 h-5 bg-primary-600 rounded flex items-center justify-center">
                                <Check className="w-4 h-4 text-white" />
                              </div>
                            ) : (
                              <div className="w-5 h-5 border-2 border-gray-300 rounded"></div>
                            )}
                          </div>
                          <input
                            type="checkbox"
                            checked={selectedBusinessIds.includes(business.id)}
                            onChange={() => handleBusinessToggle(business.id)}
                            className="sr-only"
                          />
                          <div className="flex-1">
                            <div className="text-sm font-medium text-gray-900">{business.name}</div>
                            <div className="text-xs text-gray-500">
                              {business.type === 'individual_services' ? 'Individual Services' : 
                               business.type === 'facility_booking' ? 'Facility Booking' : 'Other'}
                            </div>
                          </div>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
                {selectedBusinessIds.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {selectedBusinessIds.map((id) => {
                      const business = businesses.find((b) => b.id === id);
                      return business ? (
                        <span
                          key={id}
                          className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-800"
                        >
                          {business.name}
                          <button
                            type="button"
                            onClick={() => handleBusinessToggle(id)}
                            className="ml-1 inline-flex items-center justify-center w-4 h-4 rounded-full hover:bg-primary-200"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ) : null;
                    })}
                  </div>
                )}
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  onClick={() => setEditingLocation(null)}
                  className="btn btn-secondary flex-1"
                  disabled={saving}
                >
                  Cancel
                </button>
                <button
                  onClick={handleUpdate}
                  className="btn btn-primary flex-1"
                  disabled={saving || !editForm.name || !editForm.address || !editForm.city || !editForm.state || !editForm.zipCode}
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

