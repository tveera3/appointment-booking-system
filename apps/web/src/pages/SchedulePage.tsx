import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CreateWorkingHoursInput, createWorkingHoursSchema, CreateTimeOffInput, createTimeOffSchema, DayOfWeek } from '@appointment/shared';
import api from '@/lib/api';
import { Clock, Calendar, Plus, Trash2 } from 'lucide-react';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const SchedulePage = () => {
  const [workingHours, setWorkingHours] = useState<any[]>([]);
  const [timeOff, setTimeOff] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showWorkingHoursForm, setShowWorkingHoursForm] = useState(false);
  const [showTimeOffForm, setShowTimeOffForm] = useState(false);

  const workingHoursForm = useForm<CreateWorkingHoursInput>({
    resolver: zodResolver(createWorkingHoursSchema),
    defaultValues: {
      isActive: true,
    },
  });

  const timeOffForm = useForm<CreateTimeOffInput>({
    resolver: zodResolver(createTimeOffSchema),
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [hoursResponse, timeOffResponse] = await Promise.all([
        api.get('/providers/working-hours'),
        api.get('/providers/time-off'),
      ]);
      
      if (hoursResponse.data.success) {
        setWorkingHours(hoursResponse.data.data);
      }
      
      if (timeOffResponse.data.success) {
        setTimeOff(timeOffResponse.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch schedule data:', error);
    } finally {
      setLoading(false);
    }
  };

  const onSubmitWorkingHours = async (data: CreateWorkingHoursInput) => {
    try {
      await api.post('/providers/working-hours', data);
      alert('Working hours updated successfully!');
      setShowWorkingHoursForm(false);
      workingHoursForm.reset();
      fetchData();
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to update working hours');
    }
  };

  const onSubmitTimeOff = async (data: CreateTimeOffInput) => {
    try {
      const response = await api.post('/providers/time-off', data);
      
      if (response.data.affectedAppointments > 0) {
        alert(`Time off created. ${response.data.affectedAppointments} appointment(s) affected. Customers will be notified.`);
      } else {
        alert('Time off created successfully!');
      }
      
      setShowTimeOffForm(false);
      timeOffForm.reset();
      fetchData();
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to create time off');
    }
  };

  const handleDeleteTimeOff = async (id: string) => {
    if (!confirm('Are you sure you want to delete this time off?')) return;

    try {
      await api.delete(`/providers/time-off/${id}`);
      fetchData();
    } catch (error) {
      alert('Failed to delete time off');
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="text-center">Loading schedule...</div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Manage Schedule</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Working Hours */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-semibold flex items-center space-x-2">
              <Clock className="w-6 h-6 text-primary-600" />
              <span>Working Hours</span>
            </h2>
            <button
              onClick={() => setShowWorkingHoursForm(!showWorkingHoursForm)}
              className="btn btn-primary btn-sm"
            >
              <Plus className="w-4 h-4 mr-1" />
              Add/Edit Hours
            </button>
          </div>

          {showWorkingHoursForm && (
            <div className="card mb-4">
              <form onSubmit={workingHoursForm.handleSubmit(onSubmitWorkingHours)} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Day of Week
                  </label>
                  <select {...workingHoursForm.register('dayOfWeek', { valueAsNumber: true })} className="input">
                    {DAYS.map((day, index) => (
                      <option key={index} value={index}>
                        {day}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Start Time
                    </label>
                    <input
                      type="time"
                      {...workingHoursForm.register('startTime')}
                      className="input"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      End Time
                    </label>
                    <input
                      type="time"
                      {...workingHoursForm.register('endTime')}
                      className="input"
                    />
                  </div>
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    {...workingHoursForm.register('isActive')}
                    className="mr-2"
                  />
                  <label className="text-sm font-medium text-gray-700">
                    Active
                  </label>
                </div>

                <div className="flex space-x-2">
                  <button type="submit" className="btn btn-primary flex-1">
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowWorkingHoursForm(false)}
                    className="btn btn-secondary flex-1"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          <div className="space-y-2">
            {workingHours.length === 0 ? (
              <div className="card text-center py-8 text-gray-600">
                No working hours set
              </div>
            ) : (
              DAYS.map((day, index) => {
                const hours = workingHours.find(h => h.day_of_week === index);
                return (
                  <div key={index} className="card">
                    <div className="flex justify-between items-center">
                      <div>
                        <div className="font-medium">{day}</div>
                        {hours && hours.is_active ? (
                          <div className="text-sm text-gray-600">
                            {hours.start_time} - {hours.end_time}
                          </div>
                        ) : (
                          <div className="text-sm text-gray-400">Closed</div>
                        )}
                      </div>
                      {hours && (
                        <span className={`px-2 py-1 rounded text-xs ${
                          hours.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                        }`}>
                          {hours.is_active ? 'Active' : 'Inactive'}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Time Off */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-semibold flex items-center space-x-2">
              <Calendar className="w-6 h-6 text-primary-600" />
              <span>Time Off</span>
            </h2>
            <button
              onClick={() => setShowTimeOffForm(!showTimeOffForm)}
              className="btn btn-primary btn-sm"
            >
              <Plus className="w-4 h-4 mr-1" />
              Add Time Off
            </button>
          </div>

          {showTimeOffForm && (
            <div className="card mb-4">
              <form onSubmit={timeOffForm.handleSubmit(onSubmitTimeOff)} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Start Date
                    </label>
                    <input
                      type="date"
                      {...timeOffForm.register('startDate')}
                      min={new Date().toISOString().split('T')[0]}
                      className="input"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      End Date
                    </label>
                    <input
                      type="date"
                      {...timeOffForm.register('endDate')}
                      min={new Date().toISOString().split('T')[0]}
                      className="input"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Type
                  </label>
                  <select {...timeOffForm.register('type')} className="input">
                    <option value="vacation">Vacation</option>
                    <option value="break">Break</option>
                    <option value="holiday">Holiday</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Reason (Optional)
                  </label>
                  <textarea
                    {...timeOffForm.register('reason')}
                    className="input"
                    rows={3}
                  />
                </div>

                <div className="flex space-x-2">
                  <button type="submit" className="btn btn-primary flex-1">
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowTimeOffForm(false)}
                    className="btn btn-secondary flex-1"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          <div className="space-y-3">
            {timeOff.length === 0 ? (
              <div className="card text-center py-8 text-gray-600">
                No time off scheduled
              </div>
            ) : (
              timeOff.map((item) => (
                <div key={item.id} className="card">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <span className="px-2 py-1 rounded text-xs bg-blue-100 text-blue-800">
                          {item.type}
                        </span>
                      </div>
                      <div className="text-sm text-gray-700">
                        {new Date(item.start_date).toLocaleDateString()} - {new Date(item.end_date).toLocaleDateString()}
                      </div>
                      {item.reason && (
                        <div className="text-sm text-gray-600 mt-1">
                          {item.reason}
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => handleDeleteTimeOff(item.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

