import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import api from '@/lib/api';
import { CheckCircle, X } from 'lucide-react';

const createBusinessSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  type: z.enum(['individual_services', 'facility_booking', 'other']),
  description: z.string().optional(),
});

type CreateBusinessInput = z.infer<typeof createBusinessSchema>;

export const CreateBusiness = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateBusinessInput>({
    resolver: zodResolver(createBusinessSchema),
    defaultValues: {
      type: 'individual_services',
    },
  });

  const onSubmit = async (data: CreateBusinessInput) => {
    try {
      setLoading(true);
      setError('');
      setSuccess('');

      const response = await api.post('/admin/businesses', data);

      if (response.data.success) {
        setSuccess('Business created successfully!');
        reset();
        // Refresh the list
        window.dispatchEvent(new Event('refreshBusinesses'));
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create business');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h2 className="text-xl font-bold text-gray-900 mb-6">Create Business</h2>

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

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
            Business Name <span className="text-red-500">*</span>
          </label>
          <input type="text" id="name" {...register('name')} className="input" placeholder="e.g., Spa & Wellness Center" />
          {errors.name && <p className="text-red-600 text-sm mt-1">{errors.name.message}</p>}
        </div>

        <div>
          <label htmlFor="type" className="block text-sm font-medium text-gray-700 mb-1">
            Business Type <span className="text-red-500">*</span>
          </label>
          <select id="type" {...register('type')} className="input">
            <option value="individual_services">Individual Services (Therapists, Teachers, etc.)</option>
            <option value="facility_booking">Facility Booking (Rooms, Equipment, etc.)</option>
            <option value="other">Other</option>
          </select>
          {errors.type && <p className="text-red-600 text-sm mt-1">{errors.type.message}</p>}
        </div>

        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
            Description
          </label>
          <textarea
            id="description"
            {...register('description')}
            rows={3}
            className="input resize-none"
            placeholder="Brief description of the business..."
          />
          {errors.description && <p className="text-red-600 text-sm mt-1">{errors.description.message}</p>}
        </div>

        <button type="submit" disabled={loading} className="btn btn-primary w-full">
          {loading ? 'Creating...' : 'Create Business'}
        </button>
      </form>
    </div>
  );
};

