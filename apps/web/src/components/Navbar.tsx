import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { LogOut, Calendar, Home, Settings, UserCircle } from 'lucide-react';
import { UserRole } from '@appointment/shared';
import { NotificationBell } from './NotificationBell';

export const Navbar = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  return (
    <nav className="bg-white shadow-sm border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center space-x-8">
            <Link to="/" className="flex items-center space-x-2 text-primary-600 font-bold text-xl">
              <Calendar className="w-6 h-6" />
              <span>AppointmentHub</span>
            </Link>
            
            <div className="flex space-x-4">
              <Link to="/" className="flex items-center space-x-1 px-3 py-2 rounded-md hover:bg-gray-100">
                <Home className="w-4 h-4" />
                <span>Home</span>
              </Link>
              
              {user.role === UserRole.CUSTOMER && (
                <>
                  <Link to="/appointments" className="flex items-center space-x-1 px-3 py-2 rounded-md hover:bg-gray-100">
                    <Calendar className="w-4 h-4" />
                    <span>My Appointments</span>
                  </Link>
                  <Link to="/book" className="flex items-center space-x-1 px-3 py-2 rounded-md hover:bg-gray-100">
                    <Calendar className="w-4 h-4" />
                    <span>Book Appointment</span>
                  </Link>
                </>
              )}
              
              {user.role === UserRole.SERVICE_PROVIDER && (
                <>
                  <Link to="/appointments" className="flex items-center space-x-1 px-3 py-2 rounded-md hover:bg-gray-100">
                    <Calendar className="w-4 h-4" />
                    <span>Appointments</span>
                  </Link>
                  <Link to="/schedule" className="flex items-center space-x-1 px-3 py-2 rounded-md hover:bg-gray-100">
                    <Settings className="w-4 h-4" />
                    <span>Schedule</span>
                  </Link>
                </>
              )}
              
              {(user.role === UserRole.MANAGER || user.role === UserRole.ADMIN) && (
                <>
                  <Link to="/appointments" className="flex items-center space-x-1 px-3 py-2 rounded-md hover:bg-gray-100">
                    <Calendar className="w-4 h-4" />
                    <span>Appointments</span>
                  </Link>
                  <Link to="/manage" className="flex items-center space-x-1 px-3 py-2 rounded-md hover:bg-gray-100">
                    <Settings className="w-4 h-4" />
                    <span>Manage</span>
                  </Link>
                </>
              )}
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <NotificationBell />
            
            <div className="flex items-center space-x-2 text-sm">
              <UserCircle className="w-5 h-5 text-gray-400" />
              <span className="font-medium">{user.firstName} {user.lastName}</span>
              <span className="text-gray-500">({user.role})</span>
            </div>
            
            <button
              onClick={handleLogout}
              className="flex items-center space-x-1 px-3 py-2 rounded-md hover:bg-gray-100 text-red-600"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

