import { useState, useEffect } from 'react';
import api from '@/lib/api';
import { Trash2, Building2, Edit2, X } from 'lucide-react';

export const BusinessesList = () => {
  const [businesses, setBusinesses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingBusiness, setEditingBusiness] = useState<any | null>(null);
  const [editForm, setEditForm] = useState({ name: '', type: '', description: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchBusinesses();

    // Listen for refresh events
    const handleRefresh = () => fetchBusinesses();
    window.addEventListener('refreshBusinesses', handleRefresh);
    return () => window.removeEventListener('refreshBusinesses', handleRefresh);
  }, []);

  const fetchBusinesses = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/businesses');
      if (response.data.success) {
        setBusinesses(response.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch businesses:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (business: any) => {
    setEditingBusiness(business);
    setEditForm({
      name: business.name,
      type: business.type,
      description: business.description || '',
    });
    setError('');
  };

  const handleUpdate = async () => {
    if (!editingBusiness) return;
    
    try {
      setSaving(true);
      setError('');
      await api.put(`/admin/businesses/${editingBusiness.id}`, editForm);
      setEditingBusiness(null);
      fetchBusinesses();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to update business');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete "${name}"? This action cannot be undone.`)) return;

    try {
      await api.delete(`/admin/businesses/${id}`);
      fetchBusinesses();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to delete business');
    }
  };

  const typeLabels = {
    individual_services: 'Individual Services',
    facility_booking: 'Facility Booking',
    other: 'Other',
  };

  if (loading) {
    return <div className="card"><p className="text-gray-600">Loading businesses...</p></div>;
  }

  return (
    <div className="card">
      <h2 className="text-xl font-bold text-gray-900 mb-6">Businesses List</h2>

      {businesses.length === 0 ? (
        <div className="text-center py-8">
          <Building2 className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600">No businesses yet. Create one above!</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Description
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {businesses.map((business) => (
                <tr key={business.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{business.name}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                      {typeLabels[business.type as keyof typeof typeLabels] || business.type}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-600">{business.description || '-'}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center justify-end space-x-3">
                      <button
                        onClick={() => handleEdit(business)}
                        className="text-blue-600 hover:text-blue-900"
                        title="Edit business"
                      >
                        <Edit2 className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => handleDelete(business.id, business.name)}
                        className="text-red-600 hover:text-red-900"
                        title="Delete business"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Edit Modal */}
      {editingBusiness && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-gray-900">Edit Business</h3>
              <button
                onClick={() => setEditingBusiness(null)}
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
                  Business Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  className="input"
                  placeholder="e.g., Spa & Wellness Center"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Business Type <span className="text-red-500">*</span>
                </label>
                <select
                  value={editForm.type}
                  onChange={(e) => setEditForm({ ...editForm, type: e.target.value })}
                  className="input"
                >
                  <option value="individual_services">Individual Services (Therapists, Teachers, etc.)</option>
                  <option value="facility_booking">Facility Booking (Rooms, Equipment, etc.)</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  value={editForm.description}
                  onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                  rows={3}
                  className="input resize-none"
                  placeholder="Brief description of the business..."
                />
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  onClick={() => setEditingBusiness(null)}
                  className="btn btn-secondary flex-1"
                  disabled={saving}
                >
                  Cancel
                </button>
                <button
                  onClick={handleUpdate}
                  className="btn btn-primary flex-1"
                  disabled={saving || !editForm.name}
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

