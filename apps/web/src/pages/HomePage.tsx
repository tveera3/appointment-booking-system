import { useAuthStore } from '@/store/authStore';
import { UserRole } from '@appointment/shared';
import { Calendar, MapPin, Users, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';

export const HomePage = () => {
  const { user } = useAuthStore();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Welcome back, {user?.firstName}!
        </h1>
        <p className="text-gray-600 mt-2">
          {user?.role === UserRole.CUSTOMER && 'Book and manage your appointments'}
          {user?.role === UserRole.SERVICE_PROVIDER && 'Manage your schedule and appointments'}
          {user?.role === UserRole.MANAGER && 'Oversee appointments and providers'}
          {user?.role === UserRole.ADMIN && 'Manage the entire system'}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {user?.role === UserRole.CUSTOMER && (
          <>
            <Link to="/book" className="card hover:shadow-md transition-shadow cursor-pointer">
              <div className="flex items-center space-x-3 mb-4">
                <div className="p-3 bg-primary-100 rounded-lg">
                  <Calendar className="w-6 h-6 text-primary-600" />
                </div>
                <h3 className="text-lg font-semibold">Book Appointment</h3>
              </div>
              <p className="text-gray-600">Schedule a new appointment with a service provider</p>
            </Link>

            <Link to="/appointments" className="card hover:shadow-md transition-shadow cursor-pointer">
              <div className="flex items-center space-x-3 mb-4">
                <div className="p-3 bg-green-100 rounded-lg">
                  <Clock className="w-6 h-6 text-green-600" />
                </div>
                <h3 className="text-lg font-semibold">My Appointments</h3>
              </div>
              <p className="text-gray-600">View and manage your upcoming appointments</p>
            </Link>

            <Link to="/locations" className="card hover:shadow-md transition-shadow cursor-pointer">
              <div className="flex items-center space-x-3 mb-4">
                <div className="p-3 bg-purple-100 rounded-lg">
                  <MapPin className="w-6 h-6 text-purple-600" />
                </div>
                <h3 className="text-lg font-semibold">Find Locations</h3>
              </div>
              <p className="text-gray-600">Search for locations and service providers</p>
            </Link>
          </>
        )}

        {user?.role === UserRole.SERVICE_PROVIDER && (
          <>
            <Link to="/appointments" className="card hover:shadow-md transition-shadow cursor-pointer">
              <div className="flex items-center space-x-3 mb-4">
                <div className="p-3 bg-primary-100 rounded-lg">
                  <Calendar className="w-6 h-6 text-primary-600" />
                </div>
                <h3 className="text-lg font-semibold">My Appointments</h3>
              </div>
              <p className="text-gray-600">View and manage your scheduled appointments</p>
            </Link>

            <Link to="/schedule" className="card hover:shadow-md transition-shadow cursor-pointer">
              <div className="flex items-center space-x-3 mb-4">
                <div className="p-3 bg-green-100 rounded-lg">
                  <Clock className="w-6 h-6 text-green-600" />
                </div>
                <h3 className="text-lg font-semibold">Manage Schedule</h3>
              </div>
              <p className="text-gray-600">Set your working hours and time off</p>
            </Link>
          </>
        )}

        {(user?.role === UserRole.MANAGER || user?.role === UserRole.ADMIN) && (
          <>
            <Link to="/appointments" className="card hover:shadow-md transition-shadow cursor-pointer">
              <div className="flex items-center space-x-3 mb-4">
                <div className="p-3 bg-primary-100 rounded-lg">
                  <Calendar className="w-6 h-6 text-primary-600" />
                </div>
                <h3 className="text-lg font-semibold">All Appointments</h3>
              </div>
              <p className="text-gray-600">View and manage all appointments</p>
            </Link>

            <Link to="/users" className="card hover:shadow-md transition-shadow cursor-pointer">
              <div className="flex items-center space-x-3 mb-4">
                <div className="p-3 bg-green-100 rounded-lg">
                  <Users className="w-6 h-6 text-green-600" />
                </div>
                <h3 className="text-lg font-semibold">Manage Users</h3>
              </div>
              <p className="text-gray-600">View and manage system users</p>
            </Link>

            <Link to="/locations" className="card hover:shadow-md transition-shadow cursor-pointer">
              <div className="flex items-center space-x-3 mb-4">
                <div className="p-3 bg-purple-100 rounded-lg">
                  <MapPin className="w-6 h-6 text-purple-600" />
                </div>
                <h3 className="text-lg font-semibold">Locations</h3>
              </div>
              <p className="text-gray-600">Manage business locations</p>
            </Link>
          </>
        )}
      </div>

      <div className="mt-12 card bg-gradient-to-r from-primary-500 to-primary-600 text-white">
        <h2 className="text-2xl font-bold mb-2">Need Help?</h2>
        <p className="mb-4">Check out our guide or contact support for assistance.</p>
        <button className="bg-white text-primary-600 px-4 py-2 rounded-lg font-medium hover:bg-gray-100">
          View Documentation
        </button>
      </div>
    </div>
  );
};

