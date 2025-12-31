import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Appointment, AppointmentStatus, UserRole } from '@appointment/shared';
import { format } from 'date-fns';
import { Calendar, Clock, MapPin, User, X, Edit, Check, RefreshCw, CheckCircle } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { RescheduleModal } from '@/components/RescheduleModal';

export const AppointmentsPage = () => {
  const { user } = useAuthStore();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<AppointmentStatus | 'all'>('all');
  const [rescheduleModalOpen, setRescheduleModalOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<any>(null);
  
  const canApprove = user?.role === UserRole.SERVICE_PROVIDER || 
                     user?.role === UserRole.MANAGER || 
                     user?.role === UserRole.ADMIN;
  
  const canReschedule = user?.role === UserRole.CUSTOMER ||
                        user?.role === UserRole.MANAGER ||
                        user?.role === UserRole.ADMIN;

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      const response = await api.get('/appointments');
      if (response.data.success) {
        setAppointments(response.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch appointments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id: string) => {
    if (!confirm('Are you sure you want to cancel this appointment?')) return;

    try {
      await api.delete(`/appointments/${id}`);
      fetchAppointments();
    } catch (error) {
      alert('Failed to cancel appointment');
    }
  };

  const handleApprove = async (id: string) => {
    if (!confirm('Approve this appointment?')) return;

    try {
      await api.put(`/appointments/${id}/approve`);
      alert('Appointment approved successfully!');
      fetchAppointments();
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to approve appointment');
    }
  };

  const handleReject = async (id: string) => {
    const reason = prompt('Please provide a reason for rejection:');
    if (!reason) return;

    try {
      await api.put(`/appointments/${id}/reject`, { reason });
      alert('Appointment rejected');
      fetchAppointments();
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to reject appointment');
    }
  };

  const handleComplete = async (id: string) => {
    if (!confirm('Mark this appointment as completed?')) return;

    try {
      const notes = prompt('Add any notes about the completed service (optional):');
      await api.put(`/appointments/${id}/complete`, { notes });
      alert('Appointment marked as completed successfully!');
      fetchAppointments();
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to complete appointment');
    }
  };

  const handleRescheduleClick = (appointment: any) => {
    setSelectedAppointment(appointment);
    setRescheduleModalOpen(true);
  };

  const handleReschedule = async (data: { appointmentDate: string; startTime: string; endTime: string; reason?: string }) => {
    if (!selectedAppointment) return;

    try {
      await api.put(`/appointments/${selectedAppointment.id}/reschedule`, data);
      alert('Appointment rescheduled successfully!');
      fetchAppointments();
    } catch (error: any) {
      throw error; // Let the modal handle the error
    }
  };

  const filteredAppointments = filter === 'all'
    ? appointments
    : appointments.filter(apt => apt.status === filter);

  const getStatusColor = (status: AppointmentStatus) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'confirmed':
        return 'bg-blue-100 text-blue-800';
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      case 'rescheduled':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="text-center">Loading appointments...</div>
      </div>
    );
  }

  const pendingApprovals = appointments.filter(apt => apt.status === 'pending');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {canApprove && pendingApprovals.length > 0 && (
        <div className="mb-8 p-6 bg-yellow-50 border-l-4 border-yellow-400 rounded-lg">
          <div className="flex items-center mb-2">
            <Calendar className="w-6 h-6 text-yellow-600 mr-2" />
            <h2 className="text-xl font-bold text-yellow-900">
              Pending Approvals ({pendingApprovals.length})
            </h2>
          </div>
          <p className="text-yellow-700 mb-4">
            You have {pendingApprovals.length} appointment{pendingApprovals.length > 1 ? 's' : ''} waiting for your approval.
          </p>
          <button
            onClick={() => setFilter('pending')}
            className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors"
          >
            View Pending Appointments
          </button>
        </div>
      )}
      
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Appointments</h1>
        
        <div className="flex space-x-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg ${filter === 'all' ? 'bg-primary-600 text-white' : 'bg-gray-200'}`}
          >
            All
          </button>
          <button
            onClick={() => setFilter('pending')}
            className={`px-4 py-2 rounded-lg ${filter === 'pending' ? 'bg-primary-600 text-white' : 'bg-gray-200'}`}
          >
            Pending
          </button>
          <button
            onClick={() => setFilter('confirmed')}
            className={`px-4 py-2 rounded-lg ${filter === 'confirmed' ? 'bg-primary-600 text-white' : 'bg-gray-200'}`}
          >
            Confirmed
          </button>
        </div>
      </div>

      {filteredAppointments.length === 0 ? (
        <div className="card text-center py-12">
          <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No appointments found</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredAppointments.map((appointment) => (
            <div key={appointment.id} className="card hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(appointment.status)}`}>
                      {appointment.status}
                    </span>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2 text-gray-700">
                      <Calendar className="w-4 h-4" />
                      <span className="font-medium">
                        {format(new Date(appointment.appointment_date), 'MMMM d, yyyy')}
                      </span>
                    </div>
                    
                    <div className="flex items-center space-x-2 text-gray-700">
                      <Clock className="w-4 h-4" />
                      <span>
                        {appointment.start_time} - {appointment.end_time}
                      </span>
                    </div>
                    
                    {(appointment.provider_first_name || appointment.customer_first_name) && (
                      <div className="flex items-center space-x-2 text-gray-700">
                        <User className="w-4 h-4" />
                        <span>
                          {appointment.provider_first_name 
                            ? `Dr. ${appointment.provider_first_name} ${appointment.provider_last_name}`
                            : `${appointment.customer_first_name} ${appointment.customer_last_name}`
                          }
                        </span>
                      </div>
                    )}
                    
                    {appointment.location_name && (
                      <div className="flex items-center space-x-2 text-gray-700">
                        <MapPin className="w-4 h-4" />
                        <span>{appointment.location_name}</span>
                      </div>
                    )}
                    
                    {appointment.notes && (
                      <p className="text-gray-600 text-sm mt-2">
                        <strong>Notes:</strong> {appointment.notes}
                      </p>
                    )}
                  </div>
                </div>
                
                <div className="flex space-x-2">
                  {appointment.status === 'pending' && canApprove && (
                    <>
                      <button
                        onClick={() => handleApprove(appointment.id)}
                        className="flex items-center space-x-1 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                        title="Approve appointment"
                      >
                        <Check className="w-4 h-4" />
                        <span className="text-sm font-medium">Approve</span>
                      </button>
                      <button
                        onClick={() => handleReject(appointment.id)}
                        className="flex items-center space-x-1 px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                        title="Reject appointment"
                      >
                        <X className="w-4 h-4" />
                        <span className="text-sm font-medium">Reject</span>
                      </button>
                    </>
                  )}
                  
                  {/* Mark as Completed button for providers and managers */}
                  {appointment.status === 'confirmed' && canApprove && (
                    <button
                      onClick={() => handleComplete(appointment.id)}
                      className="flex items-center space-x-1 px-3 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                      title="Mark as completed"
                    >
                      <CheckCircle className="w-4 h-4" />
                      <span className="text-sm font-medium">Complete</span>
                    </button>
                  )}
                  
                  {/* Reschedule button for customers and managers */}
                  {appointment.status !== 'cancelled' && appointment.status !== 'completed' && appointment.status !== 'rescheduled' && canReschedule && (
                    <button
                      onClick={() => handleRescheduleClick(appointment)}
                      className="flex items-center space-x-1 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                      title="Reschedule appointment"
                    >
                      <RefreshCw className="w-4 h-4" />
                      <span className="text-sm font-medium">Reschedule</span>
                    </button>
                  )}
                  
                  {appointment.status !== 'cancelled' && appointment.status !== 'completed' && !canApprove && !canReschedule && (
                    <button
                      onClick={() => handleCancel(appointment.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                      title="Cancel appointment"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      
      {/* Reschedule Modal */}
      {selectedAppointment && (
        <RescheduleModal
          appointment={selectedAppointment}
          isOpen={rescheduleModalOpen}
          onClose={() => {
            setRescheduleModalOpen(false);
            setSelectedAppointment(null);
          }}
          onReschedule={handleReschedule}
        />
      )}
    </div>
  );
};

