import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import api from '@/lib/api';
import { CheckCircle, Copy, X } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { UserRole } from '@appointment/shared';

const createUserSchema = z.object({
  email: z.string().email('Invalid email address'),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  phone: z.string().optional(),
  role: z.enum(['customer', 'service_provider', 'manager', 'admin']),
  specialty: z.string().optional(),
  bio: z.string().optional(),
  businessOwnerId: z.string().optional(),
  locationId: z.string().optional(),
  password: z.string().optional(),
});

type CreateUserInput = z.infer<typeof createUserSchema>;

interface CreateUserFormProps {
  onUserCreated?: () => void;
}

export const CreateUserForm = ({ onUserCreated }: CreateUserFormProps) => {
  const { user: currentUser } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [generatedPassword, setGeneratedPassword] = useState('');
  const [businesses, setBusinesses] = useState<any[]>([]);
  const [locations, setLocations] = useState<any[]>([]);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<CreateUserInput>({
    resolver: zodResolver(createUserSchema),
    defaultValues: {
      role: 'customer',
    },
  });

  const selectedRole = watch('role');
  
  // Determine available roles based on current user
  const availableRoles = currentUser?.role === UserRole.ADMIN
    ? ['customer', 'service_provider', 'manager', 'admin']
    : ['customer', 'service_provider', 'manager']; // Manager cannot create admins

  useEffect(() => {
    fetchBusinesses();
    fetchLocations();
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
      const response = await api.get('/locations');
      if (response.data.success) {
        setLocations(response.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch locations:', err);
    }
  };

  const onSubmit = async (data: CreateUserInput) => {
    try {
      setLoading(true);
      setError('');
      setSuccess('');
      setGeneratedPassword('');

      const response = await api.post('/admin/users', data);

      if (response.data.success) {
        setSuccess(response.data.message);
        if (response.data.data.temporaryPassword) {
          setGeneratedPassword(response.data.data.temporaryPassword);
        }
        reset();
        
        // Trigger refresh of users list
        if (onUserCreated) {
          onUserCreated();
        }
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create user');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('Copied to clipboard!');
  };

  const roleLabels: Record<string, string> = {
    customer: 'Customer',
    service_provider: 'Service Provider',
    manager: 'Manager',
    admin: 'Admin',
  };
  
  // Filter role labels based on available roles
  const filteredRoleLabels = Object.entries(roleLabels).filter(([value]) =>
    availableRoles.includes(value)
  );

  return (
    <div className="max-w-3xl mx-auto">
      <div className="card">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Create New User</h2>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded mb-4">
            <div className="flex items-center space-x-2 mb-2">
              <CheckCircle className="w-5 h-5" />
              <p className="font-medium">{success}</p>
            </div>
            {generatedPassword && (
              <div className="mt-3 p-3 bg-green-100 rounded-md border border-green-200">
                <p className="text-sm font-semibold text-green-800 mb-1">Generated Password:</p>
                <div className="flex items-center justify-between bg-white p-2 rounded-md border border-green-300">
                  <span className="font-mono text-sm text-green-900 select-all">{generatedPassword}</span>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(generatedPassword)}
                    className="ml-3 p-1 rounded-md hover:bg-gray-100 text-gray-600"
                    title="Copy password"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs text-green-700 mt-2">
                  Please save this password securely. The user can change it after logging in.
                </p>
              </div>
            )}
            <button
              onClick={() => setSuccess('')}
              className="mt-4 text-sm text-green-600 hover:text-green-700 flex items-center"
            >
              <X className="w-4 h-4 mr-1" /> Close
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Role Selection */}
          <div>
            <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-1">
              User Role <span className="text-red-500">*</span>
            </label>
            <select id="role" {...register('role')} className="input">
              {filteredRoleLabels.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            {errors.role && <p className="text-red-600 text-sm mt-1">{errors.role.message}</p>}
          </div>

          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 mb-1">
                First Name <span className="text-red-500">*</span>
              </label>
              <input type="text" id="firstName" {...register('firstName')} className="input" />
              {errors.firstName && <p className="text-red-600 text-sm mt-1">{errors.firstName.message}</p>}
            </div>

            <div>
              <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 mb-1">
                Last Name <span className="text-red-500">*</span>
              </label>
              <input type="text" id="lastName" {...register('lastName')} className="input" />
              {errors.lastName && <p className="text-red-600 text-sm mt-1">{errors.lastName.message}</p>}
            </div>
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
              Email <span className="text-red-500">*</span>
            </label>
            <input type="email" id="email" {...register('email')} className="input" />
            {errors.email && <p className="text-red-600 text-sm mt-1">{errors.email.message}</p>}
          </div>

          <div>
            <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
              Phone
            </label>
            <input type="text" id="phone" {...register('phone')} className="input" placeholder="+1 (555) 123-4567" />
            {errors.phone && <p className="text-red-600 text-sm mt-1">{errors.phone.message}</p>}
          </div>

          {/* Optional Password */}
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
              Password (optional)
            </label>
            <input
              type="password"
              id="password"
              {...register('password')}
              className="input"
              placeholder="Leave blank to generate secure password"
            />
            <p className="text-xs text-gray-500 mt-1">
              If left blank, a secure random password will be generated.
            </p>
            {errors.password && <p className="text-red-600 text-sm mt-1">{errors.password.message}</p>}
          </div>

          {/* Service Provider/Manager specific fields */}
          {(selectedRole === 'service_provider' || selectedRole === 'manager') && (
            <>
              <div>
                <label htmlFor="specialty" className="block text-sm font-medium text-gray-700 mb-1">
                  Specialty / Department
                </label>
                <input type="text" id="specialty" {...register('specialty')} className="input" placeholder="e.g., Massage Therapy, Sales" />
                {errors.specialty && <p className="text-red-600 text-sm mt-1">{errors.specialty.message}</p>}
              </div>

              <div>
                <label htmlFor="bio" className="block text-sm font-medium text-gray-700 mb-1">
                  Bio / Description
                </label>
                <textarea id="bio" {...register('bio')} rows={3} className="input resize-none" />
                {errors.bio && <p className="text-red-600 text-sm mt-1">{errors.bio.message}</p>}
              </div>

              <div>
                <label htmlFor="businessOwnerId" className="block text-sm font-medium text-gray-700 mb-1">
                  Assign to Business
                </label>
                <select id="businessOwnerId" {...register('businessOwnerId')} className="input">
                  <option value="">None</option>
                  {businesses.map((business) => (
                    <option key={business.id} value={business.id}>
                      {business.name} ({business.type})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="locationId" className="block text-sm font-medium text-gray-700 mb-1">
                  Assign to Location
                </label>
                <select id="locationId" {...register('locationId')} className="input">
                  <option value="">None</option>
                  {locations.map((location) => (
                    <option key={location.id} value={location.id}>
                      {location.name} ({location.city}, {location.state})
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}

          <button type="submit" disabled={loading} className="btn btn-primary w-full">
            {loading ? 'Creating User...' : `Create ${roleLabels[selectedRole]}`}
          </button>
        </form>
      </div>
    </div>
  );
};

