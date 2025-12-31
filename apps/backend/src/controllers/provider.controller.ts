import { Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { query } from '../database/connection';
import { createWorkingHoursSchema, createTimeOffSchema, AppointmentBusinessLogic } from '@appointment/shared';
import { AuthRequest } from '../middleware/auth';

export const getWorkingHours = async (req: AuthRequest, res: Response) => {
  try {
    const providerId = req.params.providerId || req.user?.id;
    
    const workingHours = await query<any[]>(
      'SELECT * FROM working_hours WHERE service_provider_id = ? ORDER BY day_of_week',
      [providerId]
    );
    
    res.json({ success: true, data: workingHours });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to get working hours' });
  }
};

export const setWorkingHours = async (req: AuthRequest, res: Response) => {
  try {
    const providerId = req.user?.id;
    const validatedData = createWorkingHoursSchema.parse(req.body);
    
    // Check if working hours already exist for this day
    const existing = await query<any[]>(
      'SELECT id FROM working_hours WHERE service_provider_id = ? AND day_of_week = ?',
      [providerId, validatedData.dayOfWeek]
    );
    
    if (existing.length > 0) {
      // Update existing
      await query(
        'UPDATE working_hours SET start_time = ?, end_time = ?, is_active = ? WHERE id = ?',
        [validatedData.startTime, validatedData.endTime, validatedData.isActive, existing[0].id]
      );
    } else {
      // Insert new
      const id = uuidv4();
      await query(
        'INSERT INTO working_hours (id, service_provider_id, day_of_week, start_time, end_time, is_active) VALUES (?, ?, ?, ?, ?, ?)',
        [id, providerId, validatedData.dayOfWeek, validatedData.startTime, validatedData.endTime, validatedData.isActive]
      );
    }
    
    // Check for appointments that now fall outside the new working hours
    const affectedAppointments = await query<any[]>(
      `SELECT a.*, u.email as customer_email, u.first_name, u.last_name,
              DAYOFWEEK(a.appointment_date) - 1 as day_of_week
       FROM appointments a
       JOIN users u ON a.customer_id = u.id
       WHERE a.service_provider_id = ? 
       AND DAYOFWEEK(a.appointment_date) - 1 = ?
       AND a.appointment_date >= CURDATE()
       AND a.status NOT IN ('cancelled', 'completed', 'rescheduled')
       AND (
         a.start_time < ? OR a.end_time > ?
       )`,
      [providerId, validatedData.dayOfWeek, validatedData.startTime, validatedData.endTime]
    );
    
    // Create notifications for affected customers
    let notificationsCreated = 0;
    if (affectedAppointments.length > 0) {
      const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      const dayName = dayNames[validatedData.dayOfWeek as number] || 'this day';
      
      for (const appointment of affectedAppointments) {
        const notificationId = uuidv4();
        
        await query(
          `INSERT INTO notifications (id, user_id, appointment_id, title, message, type) VALUES (?, ?, ?, ?, ?, ?)`,
          [
            notificationId,
            appointment.customer_id,
            appointment.id,
            'Provider Schedule Changed',
            `Your appointment on ${appointment.appointment_date} at ${appointment.start_time} is now outside the provider's working hours (${dayName}: ${validatedData.startTime} - ${validatedData.endTime}). Please reschedule your appointment.`,
            'schedule_conflict'
          ]
        );
        notificationsCreated++;
      }
    }
    
    res.json({ 
      success: true, 
      message: 'Working hours updated successfully',
      affectedAppointments: affectedAppointments.length,
      notificationsCreated
    });
  } catch (error) {
    console.error('Failed to set working hours:', error);
    res.status(500).json({ success: false, error: 'Failed to set working hours' });
  }
};

export const getTimeOff = async (req: AuthRequest, res: Response) => {
  try {
    const providerId = req.params.providerId || req.user?.id;
    
    const timeOff = await query<any[]>(
      'SELECT * FROM time_off WHERE service_provider_id = ? ORDER BY start_date DESC',
      [providerId]
    );
    
    res.json({ success: true, data: timeOff });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to get time off' });
  }
};

export const createTimeOff = async (req: AuthRequest, res: Response) => {
  try {
    const providerId = req.user?.id;
    const validatedData = createTimeOffSchema.parse(req.body);
    
    const id = uuidv4();
    await query(
      'INSERT INTO time_off (id, service_provider_id, start_date, end_date, reason, type) VALUES (?, ?, ?, ?, ?, ?)',
      [id, providerId, validatedData.startDate, validatedData.endDate, validatedData.reason, validatedData.type]
    );
    
    // Check for appointments during this time off period
    const affectedAppointments = await query<any[]>(
      `SELECT a.*, u.email as customer_email, u.first_name, u.last_name
       FROM appointments a
       JOIN users u ON a.customer_id = u.id
       WHERE a.service_provider_id = ? 
       AND a.appointment_date BETWEEN ? AND ?
       AND a.status NOT IN ('cancelled', 'completed')`,
      [providerId, validatedData.startDate, validatedData.endDate]
    );
    
    // Create notifications for affected customers
    if (affectedAppointments.length > 0) {
      for (const appointment of affectedAppointments) {
        const notificationId = uuidv4();
        await query(
          `INSERT INTO notifications (id, user_id, message, type) VALUES (?, ?, ?, ?)`,
          [
            notificationId,
            appointment.customer_id,
            `Your appointment on ${appointment.appointment_date} has been affected by provider time off. Please reschedule.`,
            'vacation_conflict'
          ]
        );
      }
    }
    
    res.status(201).json({
      success: true,
      data: { id, ...validatedData },
      affectedAppointments: affectedAppointments.length,
    });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to create time off' });
  }
};

export const deleteTimeOff = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const providerId = req.user?.id;
    
    await query(
      'DELETE FROM time_off WHERE id = ? AND service_provider_id = ?',
      [id, providerId]
    );
    
    res.json({ success: true, message: 'Time off deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to delete time off' });
  }
};

export const getAvailableSlots = async (req: AuthRequest, res: Response) => {
  try {
    const { providerId, date } = req.query;
    
    if (!providerId || !date) {
      return res.status(400).json({ success: false, error: 'Provider ID and date are required' });
    }
    
    const targetDate = new Date(date as string);
    const dayOfWeek = targetDate.getDay();
    
    // Get working hours for the day
    const workingHours = await query<any[]>(
      'SELECT * FROM working_hours WHERE service_provider_id = ? AND day_of_week = ? AND is_active = true',
      [providerId, dayOfWeek]
    );
    
    if (workingHours.length === 0) {
      return res.json({ success: true, data: [] });
    }
    
    // Check if provider is on time off
    const timeOff = await query<any[]>(
      'SELECT * FROM time_off WHERE service_provider_id = ? AND ? BETWEEN start_date AND end_date',
      [providerId, date]
    );
    
    if (timeOff.length > 0) {
      return res.json({ success: true, data: [], reason: 'Provider is on time off' });
    }
    
    // Get existing appointments
    const appointments = await query<any[]>(
      'SELECT * FROM appointments WHERE service_provider_id = ? AND appointment_date = ? AND status NOT IN ("cancelled")',
      [providerId, date]
    );
    
    // Calculate available slots
    const availableSlots = AppointmentBusinessLogic.getAvailableTimeSlots(
      targetDate,
      { startTime: workingHours[0].start_time, endTime: workingHours[0].end_time },
      appointments as any,
      30 // 30-minute slots
    );
    
    res.json({ success: true, data: availableSlots });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to get available slots' });
  }
};

