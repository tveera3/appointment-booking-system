import { TimeOff, Appointment } from './types';

export class AppointmentBusinessLogic {
  /**
   * Check if an appointment falls on a provider's time off period
   */
  static isAppointmentOnTimeOff(
    appointment: Appointment,
    timeOffPeriods: TimeOff[]
  ): boolean {
    const appointmentDate = new Date(appointment.appointmentDate);
    
    return timeOffPeriods.some((timeOff) => {
      const startDate = new Date(timeOff.startDate);
      const endDate = new Date(timeOff.endDate);
      
      // Set times to start of day for comparison
      appointmentDate.setHours(0, 0, 0, 0);
      startDate.setHours(0, 0, 0, 0);
      endDate.setHours(0, 0, 0, 0);
      
      return appointmentDate >= startDate && appointmentDate <= endDate;
    });
  }

  /**
   * Check if two time slots overlap
   */
  static doTimeSlotsOverlap(
    start1: string,
    end1: string,
    start2: string,
    end2: string
  ): boolean {
    const [h1, m1] = start1.split(':').map(Number);
    const [h2, m2] = end1.split(':').map(Number);
    const [h3, m3] = start2.split(':').map(Number);
    const [h4, m4] = end2.split(':').map(Number);

    const mins1 = h1 * 60 + m1;
    const mins2 = h2 * 60 + m2;
    const mins3 = h3 * 60 + m3;
    const mins4 = h4 * 60 + m4;

    return mins1 < mins4 && mins2 > mins3;
  }

  /**
   * Check if provider has conflicting appointments
   */
  static hasConflictingAppointments(
    newAppointment: Appointment,
    existingAppointments: Appointment[]
  ): boolean {
    const newDate = new Date(newAppointment.appointmentDate).toDateString();
    
    return existingAppointments.some((existing) => {
      const existingDate = new Date(existing.appointmentDate).toDateString();
      
      // Check if same date and overlapping time slots
      return (
        newDate === existingDate &&
        existing.status !== 'cancelled' &&
        this.doTimeSlotsOverlap(
          newAppointment.startTime,
          newAppointment.endTime,
          existing.startTime,
          existing.endTime
        )
      );
    });
  }

  /**
   * Get available time slots for a provider on a specific date
   */
  static getAvailableTimeSlots(
    date: Date,
    workingHours: { startTime: string; endTime: string },
    existingAppointments: Appointment[],
    slotDuration: number = 30 // minutes
  ): string[] {
    const availableSlots: string[] = [];
    const [startHour, startMinute] = workingHours.startTime.split(':').map(Number);
    const [endHour, endMinute] = workingHours.endTime.split(':').map(Number);

    let currentMinutes = startHour * 60 + startMinute;
    const endMinutes = endHour * 60 + endMinute;

    while (currentMinutes + slotDuration <= endMinutes) {
      const slotStart = this.minutesToTimeString(currentMinutes);
      const slotEnd = this.minutesToTimeString(currentMinutes + slotDuration);

      // Check if this slot conflicts with existing appointments
      const hasConflict = existingAppointments.some((appointment) => {
        const appointmentDate = new Date(appointment.appointmentDate).toDateString();
        const targetDate = date.toDateString();
        
        return (
          appointmentDate === targetDate &&
          appointment.status !== 'cancelled' &&
          this.doTimeSlotsOverlap(slotStart, slotEnd, appointment.startTime, appointment.endTime)
        );
      });

      if (!hasConflict) {
        availableSlots.push(slotStart);
      }

      currentMinutes += slotDuration;
    }

    return availableSlots;
  }

  /**
   * Convert minutes to HH:MM format
   */
  private static minutesToTimeString(minutes: number): string {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
  }

  /**
   * Calculate appointment duration in minutes
   */
  static calculateDuration(startTime: string, endTime: string): number {
    const [startHour, startMinute] = startTime.split(':').map(Number);
    const [endHour, endMinute] = endTime.split(':').map(Number);
    
    const startMinutes = startHour * 60 + startMinute;
    const endMinutes = endHour * 60 + endMinute;
    
    return endMinutes - startMinutes;
  }
}

