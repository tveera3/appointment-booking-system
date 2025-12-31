import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CreateAppointmentInput, createAppointmentSchema } from '@appointment/shared';
import api from '@/lib/api';
import { Calendar, MapPin, User, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const BookAppointmentPage = () => {
  const navigate = useNavigate();
  const [locations, setLocations] = useState<any[]>([]);
  const [providers, setProviders] = useState<any[]>([]);
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [workingHours, setWorkingHours] = useState<any>(null);
  const [availabilityMessage, setAvailabilityMessage] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('');
  const [selectedProvider, setSelectedProvider] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [minDate, setMinDate] = useState('');
  const [maxDate, setMaxDate] = useState('');
  const [bookingConstraints, setBookingConstraints] = useState<any>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<CreateAppointmentInput>({
    resolver: zodResolver(createAppointmentSchema),
  });

  useEffect(() => {
    fetchLocations();
    fetchBookingConstraints();
  }, []);

  useEffect(() => {
    if (selectedLocation) {
      fetchProviders(selectedLocation);
    }
  }, [selectedLocation]);

  useEffect(() => {
    if (selectedProvider && selectedDate) {
      fetchAvailableSlots(selectedProvider, selectedDate);
    }
  }, [selectedProvider, selectedDate]);

  const fetchLocations = async () => {
    try {
      const response = await api.get('/locations');
      if (response.data.success) {
        setLocations(response.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch locations:', error);
    }
  };

  const fetchBookingConstraints = async () => {
    try {
      const response = await api.get('/settings/booking-constraints');
      if (response.data.success) {
        const constraints = response.data.data;
        setBookingConstraints(constraints);
        
        // Set min date (today or min hours ahead)
        const today = new Date().toISOString().split('T')[0];
        setMinDate(today);
        
        // Set max date from constraints
        setMaxDate(constraints.maxDate);
      }
    } catch (error) {
      console.error('Failed to fetch booking constraints:', error);
      // Set default values if fetch fails
      setMinDate(new Date().toISOString().split('T')[0]);
      const defaultMaxDate = new Date();
      defaultMaxDate.setDate(defaultMaxDate.getDate() + 90);
      setMaxDate(defaultMaxDate.toISOString().split('T')[0]);
    }
  };

  const fetchProviders = async (locationId: string) => {
    try {
      const response = await api.get(`/locations/${locationId}/providers`);
      if (response.data.success) {
        setProviders(response.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch providers:', error);
    }
  };

  const generateTimeSlots = (startTime: string, endTime: string, bookedSlots: any[]): string[] => {
    const slots: string[] = [];
    const [startHour, startMin] = startTime.split(':').map(Number);
    const [endHour, endMin] = endTime.split(':').map(Number);
    
    let currentMinutes = startHour * 60 + startMin;
    const endMinutes = endHour * 60 + endMin;
    
    while (currentMinutes + 30 <= endMinutes) {
      const hours = Math.floor(currentMinutes / 60);
      const minutes = currentMinutes % 60;
      const timeSlot = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
      
      // Check if this slot conflicts with any booked slots
      const slotEndMinutes = currentMinutes + 30;
      const slotEndTime = `${Math.floor(slotEndMinutes / 60).toString().padStart(2, '0')}:${(slotEndMinutes % 60).toString().padStart(2, '0')}`;
      
      const isBooked = bookedSlots.some(booked => {
        // Check if there's any overlap
        return timeSlot < booked.endTime && slotEndTime > booked.startTime;
      });
      
      if (!isBooked) {
        slots.push(timeSlot);
      }
      
      currentMinutes += 30; // 30-minute intervals
    }
    
    return slots;
  };

  const fetchAvailableSlots = async (providerId: string, date: string) => {
    try {
      setAvailabilityMessage('');
      setWorkingHours(null);
      setAvailableSlots([]);
      
      const response = await api.get('/appointments/available-slots', {
        params: { providerId, date },
      });
      
      if (response.data.success) {
        const data = response.data.data;
        
        if (!data.available) {
          // Provider not available
          setAvailabilityMessage(data.reason || 'Provider is not available on this date');
          setAvailableSlots([]);
          setWorkingHours(null);
        } else {
          // Provider is available, generate time slots
          setWorkingHours(data.workingHours);
          setAvailabilityMessage('');
          
          const slots = generateTimeSlots(
            data.workingHours.startTime,
            data.workingHours.endTime,
            data.bookedSlots || []
          );
          
          setAvailableSlots(slots);
        }
      }
    } catch (error) {
      console.error('Failed to fetch available slots:', error);
      setAvailableSlots([]);
      setAvailabilityMessage('Failed to check availability');
    }
  };

  const calculateEndTime = (startTime: string): string => {
    const [hours, minutes] = startTime.split(':').map(Number);
    const totalMinutes = hours * 60 + minutes + 30; // 30-minute slots
    const endHours = Math.floor(totalMinutes / 60);
    const endMinutes = totalMinutes % 60;
    return `${endHours.toString().padStart(2, '0')}:${endMinutes.toString().padStart(2, '0')}`;
  };

  const onSubmit = async (data: CreateAppointmentInput) => {
    try {
      setLoading(true);
      setError('');
      
      // Calculate end time based on start time (30-minute appointments)
      const endTime = calculateEndTime(data.startTime);
      
      const response = await api.post('/appointments', {
        ...data,
        endTime,
      });
      
      if (response.data.success) {
        alert('Appointment booked successfully!');
        navigate('/appointments');
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to book appointment');
    } finally {
      setLoading(false);
    }
  };

  const handleSlotSelect = (slot: string) => {
    setValue('startTime', slot);
    setValue('endTime', calculateEndTime(slot));
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Book Appointment</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-lg">
            {error}
          </div>
        )}

        {/* Step 1: Select Location */}
        <div className="card">
          <div className="flex items-center space-x-2 mb-4">
            <MapPin className="w-5 h-5 text-primary-600" />
            <h2 className="text-xl font-semibold">Select Location</h2>
          </div>
          
          <select
            {...register('locationId')}
            onChange={(e) => {
              setSelectedLocation(e.target.value);
              setValue('locationId', e.target.value);
              setSelectedProvider('');
              setProviders([]);
            }}
            className="input"
          >
            <option value="">Choose a location</option>
            {locations.map((location) => (
              <option key={location.id} value={location.id}>
                {location.name} - {location.city}, {location.state}
              </option>
            ))}
          </select>
          {errors.locationId && (
            <p className="text-red-600 text-sm mt-1">{errors.locationId.message}</p>
          )}
        </div>

        {/* Step 2: Select Provider */}
        {selectedLocation && (
          <div className="card">
            <div className="flex items-center space-x-2 mb-4">
              <User className="w-5 h-5 text-primary-600" />
              <h2 className="text-xl font-semibold">Select Provider</h2>
            </div>
            
            {providers.length === 0 ? (
              <p className="text-gray-600">No providers available at this location</p>
            ) : (
              <div className="grid grid-cols-1 gap-3">
                {providers.map((provider) => (
                  <button
                    key={provider.id}
                    type="button"
                    onClick={() => {
                      setSelectedProvider(provider.id);
                      setValue('serviceProviderId', provider.id);
                    }}
                    className={`p-4 border-2 rounded-lg text-left transition-colors ${
                      selectedProvider === provider.id
                        ? 'border-primary-600 bg-primary-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="font-medium">
                      {provider.first_name} {provider.last_name}
                    </div>
                    {provider.specialty && (
                      <div className="text-sm text-gray-600">{provider.specialty}</div>
                    )}
                    {provider.status && (
                      <div className={`text-sm mt-1 ${
                        provider.status === 'available' ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {provider.status}
                      </div>
                    )}
                  </button>
                ))}
              </div>
            )}
            {errors.serviceProviderId && (
              <p className="text-red-600 text-sm mt-1">{errors.serviceProviderId.message}</p>
            )}
          </div>
        )}

        {/* Step 3: Select Date */}
        {selectedProvider && (
          <div className="card">
            <div className="flex items-center space-x-2 mb-4">
              <Calendar className="w-5 h-5 text-primary-600" />
              <h2 className="text-xl font-semibold">Select Date</h2>
            </div>
            
            <input
              type="date"
              {...register('appointmentDate')}
              min={minDate}
              max={maxDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="input"
            />
            {bookingConstraints && (
              <p className="text-xs text-gray-500 mt-1">
                You can book appointments up to {bookingConstraints.maxBookingDaysAhead} days in advance
              </p>
            )}
            {errors.appointmentDate && (
              <p className="text-red-600 text-sm mt-1">{errors.appointmentDate.message}</p>
            )}
          </div>
        )}

        {/* Step 4: Select Time Slot */}
        {selectedDate && (
          <div className="card">
            <div className="flex items-center space-x-2 mb-4">
              <Clock className="w-5 h-5 text-primary-600" />
              <h2 className="text-xl font-semibold">Select Time Slot</h2>
            </div>
            
            {availabilityMessage ? (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <p className="text-yellow-800">{availabilityMessage}</p>
              </div>
            ) : workingHours ? (
              <div className="space-y-4">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-sm font-semibold text-blue-900 mb-1">Provider's Working Hours:</p>
                  <p className="text-blue-700 font-mono">
                    {workingHours.startTime} - {workingHours.endTime}
                  </p>
                  <p className="text-xs text-blue-600 mt-1">
                    Select a 30-minute time slot
                  </p>
                </div>
                
                {availableSlots.length === 0 ? (
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                    <p className="text-gray-600 text-center">No available slots for this date</p>
                  </div>
                ) : (
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-3">
                      Available Time Slots ({availableSlots.length}):
                    </p>
                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
                      {availableSlots.map((slot) => (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => handleSlotSelect(slot)}
                          className={`p-3 border-2 rounded-lg text-center font-mono text-sm transition-all ${
                            watch('startTime') === slot
                              ? 'border-primary-600 bg-primary-600 text-white shadow-md'
                              : 'border-gray-200 hover:border-primary-300 hover:bg-primary-50'
                          }`}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center justify-center py-8">
                <div className="text-center">
                  <Clock className="w-8 h-8 text-gray-400 mx-auto mb-2 animate-spin" />
                  <p className="text-gray-600">Checking availability...</p>
                </div>
              </div>
            )}
            {errors.startTime && (
              <p className="text-red-600 text-sm mt-2">{errors.startTime.message}</p>
            )}
          </div>
        )}

        {/* Notes */}
        {watch('startTime') && (
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Additional Notes (Optional)</h2>
            <textarea
              {...register('notes')}
              className="input"
              rows={4}
              placeholder="Any special requests or information..."
            />
          </div>
        )}

        {/* Submit */}
        {watch('startTime') && (
          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary w-full"
          >
            {loading ? 'Booking...' : 'Confirm Booking'}
          </button>
        )}
      </form>
    </div>
  );
};

