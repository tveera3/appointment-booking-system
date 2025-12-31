import { useState, useEffect } from 'react';
import { X, Clock, AlertCircle } from 'lucide-react';
import api from '@/lib/api';

interface RescheduleModalProps {
  appointment: any;
  isOpen: boolean;
  onClose: () => void;
  onReschedule: (data: { appointmentDate: string; startTime: string; endTime: string; reason?: string }) => Promise<void>;
}

export const RescheduleModal = ({ appointment, isOpen, onClose, onReschedule }: RescheduleModalProps) => {
  const [appointmentDate, setAppointmentDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [workingHours, setWorkingHours] = useState<any>(null);
  const [availabilityMessage, setAvailabilityMessage] = useState('');
  const [loadingAvailability, setLoadingAvailability] = useState(false);
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);

  // Fetch availability when date changes
  useEffect(() => {
    if (appointmentDate && appointment?.service_provider_id) {
      fetchAvailability();
    }
  }, [appointmentDate]);

  // Auto-calculate end time when start time changes (30-minute appointments)
  useEffect(() => {
    if (startTime) {
      const [hours, minutes] = startTime.split(':').map(Number);
      const totalMinutes = hours * 60 + minutes + 30;
      const endHours = Math.floor(totalMinutes / 60);
      const endMinutes = totalMinutes % 60;
      const calculatedEndTime = `${endHours.toString().padStart(2, '0')}:${endMinutes.toString().padStart(2, '0')}`;
      setEndTime(calculatedEndTime);
    }
  }, [startTime]);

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
        // Exclude the current appointment being rescheduled
        if (booked.appointmentId === appointment.id) return false;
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

  const fetchAvailability = async () => {
    try {
      setLoadingAvailability(true);
      setAvailabilityMessage('');
      setWorkingHours(null);
      setAvailableSlots([]);
      
      const response = await api.get('/appointments/available-slots', {
        params: {
          providerId: appointment.service_provider_id,
          date: appointmentDate,
        },
      });

      if (response.data.success) {
        const data = response.data.data;

        if (!data.available) {
          setAvailabilityMessage(data.reason || 'Provider is not available on this date');
          setWorkingHours(null);
          setAvailableSlots([]);
        } else {
          setWorkingHours(data.workingHours);
          setAvailabilityMessage('');
          
          // Generate time slots
          const slots = generateTimeSlots(
            data.workingHours.startTime,
            data.workingHours.endTime,
            data.bookedSlots || []
          );
          
          setAvailableSlots(slots);
        }
      }
    } catch (err) {
      console.error('Failed to fetch availability:', err);
      setAvailabilityMessage('Failed to check availability');
      setAvailableSlots([]);
    } finally {
      setLoadingAvailability(false);
    }
  };

  const handleSlotSelect = (slot: string) => {
    setStartTime(slot);
    // End time will be auto-calculated by the useEffect
  };

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!appointmentDate) {
      setError('Please select a new date');
      return;
    }
    
    if (!startTime || !endTime) {
      setError('Please select a time slot');
      return;
    }
    
    if (!workingHours) {
      setError('Please wait for availability check to complete');
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      await onReschedule({
        appointmentDate,
        startTime,
        endTime,
        reason,
      });
      
      // Reset form and close
      setAppointmentDate('');
      setStartTime('');
      setEndTime('');
      setReason('');
      setWorkingHours(null);
      setAvailabilityMessage('');
      setAvailableSlots([]);
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to reschedule appointment');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setAppointmentDate('');
    setStartTime('');
    setEndTime('');
    setReason('');
    setError('');
    setWorkingHours(null);
    setAvailabilityMessage('');
    setAvailableSlots([]);
    onClose();
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 z-40"
        onClick={handleClose}
      />

      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b">
            <h2 className="text-xl font-semibold">Reschedule Appointment</h2>
            <button
              onClick={handleClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {/* Current Appointment Info */}
            <div className="bg-blue-50 p-4 rounded-lg mb-4">
              <p className="text-sm font-semibold text-blue-900 mb-1">Current Appointment:</p>
              <p className="text-sm text-blue-700">
                {new Date(appointment.appointment_date).toLocaleDateString()} at {appointment.start_time} - {appointment.end_time}
              </p>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                {error}
              </div>
            )}

            {/* New Date */}
            <div>
              <label htmlFor="appointmentDate" className="block text-sm font-medium text-gray-700 mb-1">
                New Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                id="appointmentDate"
                value={appointmentDate}
                onChange={(e) => {
                  setAppointmentDate(e.target.value);
                  setStartTime('');
                  setEndTime('');
                }}
                min={new Date().toISOString().split('T')[0]}
                className="input"
                required
              />
            </div>

            {/* Availability Info and Time Slots */}
            {appointmentDate && (
              <div>
                {loadingAvailability && (
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 flex items-center space-x-2">
                    <Clock className="w-4 h-4 text-gray-500 animate-spin" />
                    <span className="text-sm text-gray-600">Checking availability...</span>
                  </div>
                )}

                {!loadingAvailability && availabilityMessage && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 flex items-start space-x-2">
                    <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-yellow-900">Not Available</p>
                      <p className="text-sm text-yellow-700">{availabilityMessage}</p>
                    </div>
                  </div>
                )}

                {!loadingAvailability && workingHours && (
                  <div className="space-y-4">
                    <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                      <div className="flex items-start space-x-2">
                        <Clock className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                        <div className="flex-1">
                          <p className="text-sm font-semibold text-green-900 mb-1">
                            Provider's Working Hours:
                          </p>
                          <p className="text-sm text-green-700 font-mono">
                            {workingHours.startTime} - {workingHours.endTime}
                          </p>
                          <p className="text-xs text-green-600 mt-1">
                            Please select a time within these hours
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Time Slots */}
                    {availableSlots.length === 0 ? (
                      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                        <p className="text-gray-600 text-center text-sm">No available slots for this date</p>
                      </div>
                    ) : (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-3">
                          Select Time Slot <span className="text-red-500">*</span>
                        </label>
                        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
                          {availableSlots.map((slot) => (
                            <button
                              key={slot}
                              type="button"
                              onClick={() => handleSlotSelect(slot)}
                              className={`p-3 border-2 rounded-lg text-center font-mono text-sm transition-all ${
                                startTime === slot
                                  ? 'border-primary-600 bg-primary-600 text-white shadow-md'
                                  : 'border-gray-200 hover:border-primary-300 hover:bg-primary-50'
                              }`}
                            >
                              {slot}
                            </button>
                          ))}
                        </div>
                        {startTime && endTime && (
                          <p className="text-xs text-gray-600 mt-3 text-center">
                            Selected: <span className="font-mono font-medium">{startTime} - {endTime}</span>
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Reason */}
            <div>
              <label htmlFor="reason" className="block text-sm font-medium text-gray-700 mb-1">
                Reason (Optional)
              </label>
              <textarea
                id="reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={3}
                className="input resize-none"
                placeholder="Why are you rescheduling?"
              />
            </div>

            {/* Actions */}
            <div className="flex space-x-3 pt-4">
              <button
                type="button"
                onClick={handleClose}
                className="btn btn-secondary flex-1"
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary flex-1"
                disabled={isSubmitting || !appointmentDate || !startTime || !endTime || loadingAvailability}
              >
                {isSubmitting ? 'Rescheduling...' : 'Reschedule'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

