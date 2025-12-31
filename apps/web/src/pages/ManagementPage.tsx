import { useState } from 'react';
import { Users, Building2, MapPin, Settings as SettingsIcon, UserPlus } from 'lucide-react';
import { CreateUserForm } from '@/components/admin/CreateUserForm';
import { UsersManagement } from '@/components/management/UsersManagement';
import { CreateBusiness } from '@/components/admin/CreateBusiness';
import { CreateLocation } from '@/components/admin/CreateLocation';
import { BusinessesList } from '@/components/admin/BusinessesList';
import { LocationsList } from '@/components/admin/LocationsList';
import { SystemSettings } from '@/components/management/SystemSettings';
import { useAuthStore } from '@/store/authStore';

type TabType = 'users' | 'organizations' | 'settings';

export const ManagementPage = () => {
  const [activeTab, setActiveTab] = useState<TabType>('users');
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const { user } = useAuthStore();
  const isAdmin = user?.role === 'admin';

  const handleUserCreated = () => {
    // Trigger refresh of users list
    setRefreshTrigger(prev => prev + 1);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Management Dashboard</h1>

      {/* Main Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8" aria-label="Tabs">
          <button
            onClick={() => setActiveTab('users')}
            className={`${
              activeTab === 'users'
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2`}
          >
            <Users className="w-5 h-5" />
            <span>User Management</span>
          </button>

          <button
            onClick={() => setActiveTab('organizations')}
            className={`${
              activeTab === 'organizations'
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2`}
          >
            <Building2 className="w-5 h-5" />
            <span>Organizations</span>
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`${
              activeTab === 'settings'
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2`}
          >
            <SettingsIcon className="w-5 h-5" />
            <span>System Settings</span>
          </button>
        </nav>
      </div>

      {/* Tab Content */}
      <div className="mt-6">
        {/* User Management Tab */}
        {activeTab === 'users' && (
          <div className="space-y-8">
            {/* Create User Section */}
            <div>
              <h2 className="text-2xl font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                <UserPlus className="w-6 h-6 text-primary-600" />
                <span>Create New User</span>
              </h2>
              <CreateUserForm onUserCreated={handleUserCreated} />
            </div>

            {/* Divider */}
            <div className="border-t border-gray-200"></div>

            {/* Users List Section */}
            <div>
              <h2 className="text-2xl font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                <Users className="w-6 h-6 text-primary-600" />
                <span>Manage Existing Users</span>
              </h2>
              <UsersManagement key={refreshTrigger} />
            </div>
          </div>
        )}

        {/* Organizations Tab */}
        {activeTab === 'organizations' && (
          <div className="space-y-8">
            {/* Businesses Section - Both Admin and Manager */}
            <div>
              <h2 className="text-2xl font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                <Building2 className="w-6 h-6 text-primary-600" />
                <span>Businesses</span>
              </h2>
              <div className="space-y-6">
                <CreateBusiness />
                <BusinessesList />
              </div>
            </div>

            {/* Divider */}
            <div className="border-t border-gray-200"></div>

            {/* Locations Section */}
            <div>
              <h2 className="text-2xl font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                <MapPin className="w-6 h-6 text-primary-600" />
                <span>Locations</span>
              </h2>
              <div className="space-y-6">
                <CreateLocation />
                <LocationsList />
              </div>
            </div>
          </div>
        )}

        {/* System Settings Tab */}
        {activeTab === 'settings' && (
          <div>
            <SystemSettings />
          </div>
        )}
      </div>
    </div>
  );
};

