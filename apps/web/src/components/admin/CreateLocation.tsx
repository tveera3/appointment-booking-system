import { useState, useEffect, useRef } from 'react';
import api from '@/lib/api';
import { CheckCircle, X, ChevronDown, Check } from 'lucide-react';

export const CreateLocation = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [businesses, setBusinesses] = useState<any[]>([]);
  const [selectedBusinessIds, setSelectedBusinessIds] = useState<string[]>([]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    phone: '',
  });

  useEffect(() => {
    fetchBusinesses();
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

  const handleBusinessToggle = (businessId: string) => {
    setSelectedBusinessIds(prev =>
      prev.includes(businessId)
        ? prev.filter(id => id !== businessId)
        : [...prev, businessId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (selectedBusinessIds.length === 0) {
      setError('Please select at least one business');
      return;
    }

    try {
      setLoading(true);
      setError('');
      setSuccess('');

      const response = await api.post('/locations', {
        ...formData,
        businessIds: selectedBusinessIds,
      });

      if (response.data.success) {
        setSuccess('Location created successfully!');
        setFormData({
          name: '',
          address: '',
          city: '',
          state: '',
          zipCode: '',
          phone: '',
        });
        setSelectedBusinessIds([]);
        // Refresh the list
        window.dispatchEvent(new Event('refreshLocations'));
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create location');
    } finally {
      setLoading(false);
    }
  };

  const typeLabels = {
    individual_services: 'Individual Services',
    facility_booking: 'Facility Booking',
    other: 'Other',
  };

  return (
    <div className="card">
      <h2 className="text-xl font-bold text-gray-900 mb-6">Create Location</h2>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded mb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <CheckCircle className="w-5 h-5" />
              <p className="font-medium">{success}</p>
            </div>
            <button onClick={() => setSuccess('')} className="text-green-600 hover:text-green-700">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
            Location Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="input"
            placeholder="e.g., Downtown Service Center"
            required
          />
        </div>

        <div>
          <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-1">
            Street Address <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="address"
            value={formData.address}
            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
            className="input"
            placeholder="123 Main Street"
            required
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="city" className="block text-sm font-medium text-gray-700 mb-1">
              City <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="city"
              value={formData.city}
              onChange={(e) => setFormData({ ...formData, city: e.target.value })}
              className="input"
              placeholder="San Francisco"
              required
            />
          </div>

          <div>
            <label htmlFor="state" className="block text-sm font-medium text-gray-700 mb-1">
              State <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="state"
              value={formData.state}
              onChange={(e) => setFormData({ ...formData, state: e.target.value })}
              className="input"
              placeholder="CA"
              maxLength={2}
              required
            />
          </div>

          <div>
            <label htmlFor="zipCode" className="block text-sm font-medium text-gray-700 mb-1">
              ZIP Code <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="zipCode"
              value={formData.zipCode}
              onChange={(e) => setFormData({ ...formData, zipCode: e.target.value })}
              className="input"
              placeholder="94102"
              required
            />
          </div>
        </div>

        <div>
          <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
            Phone
          </label>
          <input
            type="text"
            id="phone"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            className="input"
            placeholder="+1 (555) 123-4567"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Associated Businesses <span className="text-red-500">*</span>
          </label>
          <p className="text-xs text-gray-500 mb-2">
            Select one or more businesses that operate at this location
          </p>
          {businesses.length === 0 ? (
            <p className="text-sm text-gray-500 italic">No businesses available. Create a business first.</p>
          ) : (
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
                          {typeLabels[business.type as keyof typeof typeLabels] || business.type}
                        </div>
                      </div>
                    </label>
                  ))}
                </div>
              )}
            </div>
          )}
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

        <button
          type="submit"
          disabled={loading || businesses.length === 0}
          className="btn btn-primary w-full"
        >
          {loading ? 'Creating...' : 'Create Location'}
        </button>
      </form>
    </div>
  );
};
