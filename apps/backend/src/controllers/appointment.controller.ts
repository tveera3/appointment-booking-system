import { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { query } from '../database/connection';
import { createAppointmentSchema, updateAppointmentSchema, AppointmentBusinessLogic, UserRole } from '@appointment/shared';
import { AuthRequest } from '../middleware/auth';
import { sendNotification } from './notification.controller';
import { getHierarchicalSetting } from './settings.controller';

export const createAppointment = async (req: AuthRequest, res: Response) => {
  try {
    const validatedData = createAppointmentSchema.parse(req.body);
    const customerId = req.user?.id;
    
    // Get provider's business owner and location for hierarchical settings
    const providerInfo = await query<any[]>(
      'SELECT business_owner_id, location_id FROM users WHERE id = ?',
      [validatedData.serviceProviderId]
    );
    
    const businessOwnerId = providerInfo[0]?.business_owner_id;
    const locationId = providerInfo[0]?.location_id;
    
    // Get booking constraints from hierarchical system settings
    const maxDaysSetting = await getHierarchicalSetting(
      'max_booking_days_ahead',
      validatedData.serviceProviderId,
      locationId,
      businessOwnerId
    );
    
    const minHoursSetting = await getHierarchicalSetting(
      'min_booking_hours_ahead',
      validatedData.serviceProviderId,
      locationId,
      businessOwnerId
    );
    
    const maxBookingDaysAhead = maxDaysSetting ? parseInt(maxDaysSetting.setting_value) : 90;
    const minBookingHoursAhead = minHoursSetting ? parseInt(minHoursSetting.setting_value) : 1;
    
    // Validate appointment date is within allowed booking window
    const appointmentDate = new Date(validatedData.appointmentDate + 'T00:00:00');
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const maxDate = new Date(today);
    maxDate.setDate(maxDate.getDate() + maxBookingDaysAhead);
    
    if (appointmentDate > maxDate) {
      return res.status(400).json({
        success: false,
        error: `Appointments can only be booked up to ${maxBookingDaysAhead} days in advance`,
      });
    }
    
    // Validate appointment is not too soon (min hours ahead)
    const appointmentDateTime = new Date(validatedData.appointmentDate + 'T' + validatedData.startTime);
    const minDateTime = new Date();
    minDateTime.setHours(minDateTime.getHours() + minBookingHoursAhead);
    
    if (appointmentDateTime < minDateTime) {
      return res.status(400).json({
        success: false,
        error: `Appointments must be booked at least ${minBookingHoursAhead} hour(s) in advance`,
      });
    }
    
    // Check if service provider exists and is available
    const providers = await query<any[]>(
      'SELECT id FROM users WHERE id = ? AND role = ?',
      [validatedData.serviceProviderId, 'service_provider']
    );
    
    if (providers.length === 0) {
      return res.status(404).json({ success: false, error: 'Service provider not found' });
    }
    
    // Check for time off periods
    const timeOffPeriods = await query<any[]>(
      `SELECT * FROM time_off WHERE service_provider_id = ? 
       AND ? BETWEEN start_date AND end_date`,
      [validatedData.serviceProviderId, validatedData.appointmentDate]
    );
    
    if (timeOffPeriods.length > 0) {
      return res.status(400).json({
        success: false,
        error: 'Service provider is not available on this date',
        details: timeOffPeriods[0].type,
      });
    }
    
    // Check working hours for the requested date and time
    // Parse date string correctly to avoid timezone issues
    const [apptYear, apptMonth, apptDay] = validatedData.appointmentDate.split('-').map(Number);
    const appointmentDateObj = new Date(apptYear, apptMonth - 1, apptDay);
    const dayOfWeek = appointmentDateObj.getDay(); // 0 = Sunday, 6 = Saturday
    
    // First check for specific date working hours, then fall back to day of week
    const workingHours = await query<any[]>(
      `SELECT * FROM working_hours 
       WHERE service_provider_id = ? 
       AND is_active = TRUE
       AND (
         (specific_date = ?) OR 
         (specific_date IS NULL AND day_of_week = ?)
       )
       ORDER BY specific_date DESC
       LIMIT 1`,
      [validatedData.serviceProviderId, validatedData.appointmentDate, dayOfWeek]
    );
    
    if (workingHours.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Service provider has not set working hours for this day',
      });
    }
    
    const workingHour = workingHours[0];
    const requestedStartTime = validatedData.startTime;
    const requestedEndTime = validatedData.endTime;
    const providerStartTime = workingHour.start_time;
    const providerEndTime = workingHour.end_time;
    
    // Convert times to comparable format (HH:MM)
    const normalizeTime = (time: string) => {
      // Handle both HH:MM:SS and HH:MM formats
      return time.substring(0, 5);
    };
    
    const normalizedRequestedStart = normalizeTime(requestedStartTime);
    const normalizedRequestedEnd = normalizeTime(requestedEndTime);
    const normalizedProviderStart = normalizeTime(providerStartTime);
    const normalizedProviderEnd = normalizeTime(providerEndTime);
    
    if (normalizedRequestedStart < normalizedProviderStart || normalizedRequestedEnd > normalizedProviderEnd) {
      return res.status(400).json({
        success: false,
        error: `Provider is only available from ${normalizedProviderStart} to ${normalizedProviderEnd} on this day`,
        workingHours: {
          startTime: normalizedProviderStart,
          endTime: normalizedProviderEnd,
        },
      });
    }
    
    // Check for conflicting appointments
    const existingAppointments = await query<any[]>(
      `SELECT * FROM appointments 
       WHERE service_provider_id = ? 
       AND appointment_date = ? 
       AND status NOT IN ('cancelled')`,
      [validatedData.serviceProviderId, validatedData.appointmentDate]
    );
    
    const newAppointment = {
      id: uuidv4(),
      customerId,
      serviceProviderId: validatedData.serviceProviderId,
      locationId: validatedData.locationId,
      appointmentDate: new Date(validatedData.appointmentDate),
      startTime: validatedData.startTime,
      endTime: validatedData.endTime,
      status: 'pending' as const,
      notes: validatedData.notes,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    if (AppointmentBusinessLogic.hasConflictingAppointments(newAppointment as any, existingAppointments as any)) {
      return res.status(400).json({
        success: false,
        error: 'Time slot is already booked',
      });
    }
    
    // Create appointment
    const appointmentId = uuidv4();
    await query(
      `INSERT INTO appointments 
       (id, customer_id, service_provider_id, location_id, appointment_date, start_time, end_time, notes, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [appointmentId, customerId, validatedData.serviceProviderId, validatedData.locationId,
       validatedData.appointmentDate, validatedData.startTime, validatedData.endTime, 
       validatedData.notes, 'pending']
    );
    
    // Send notifications to provider and manager
    try {
      // Get provider details
      const [provider] = await query<any[]>(
        'SELECT id, email, first_name, last_name, business_owner_id FROM users WHERE id = ?',
        [validatedData.serviceProviderId]
      );
      
      if (provider) {
        // Notify the provider
        await sendNotification(
          provider.id,
          appointmentId,
          'New Appointment Request',
          `You have a new appointment request for ${validatedData.appointmentDate} at ${validatedData.startTime}. Please review and approve.`,
          'approval_required'
        );
        
        // Notify manager if exists
        if (provider.business_owner_id) {
          const managers = await query<any[]>(
            'SELECT id FROM users WHERE business_owner_id = ? AND role = ?',
            [provider.business_owner_id, UserRole.MANAGER]
          );
          
          for (const manager of managers) {
            await sendNotification(
              manager.id,
              appointmentId,
              'New Appointment Request',
              `A new appointment request for ${provider.first_name} ${provider.last_name} on ${validatedData.appointmentDate} at ${validatedData.startTime} requires your approval.`,
              'approval_required'
            );
          }
        }
      }
    } catch (notifError) {
      console.error('Error sending notifications:', notifError);
      // Don't fail the appointment creation if notification fails
    }
    
    res.status(201).json({
      success: true,
      data: { id: appointmentId, ...validatedData, customerId, status: 'pending' },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: 'Failed to create appointment' });
  }
};

export const getAppointments = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const userRole = req.user?.role;
    
    let appointments;
    
    if (userRole === 'customer') {
      appointments = await query<any[]>(
        `SELECT a.*, 
         u.first_name as provider_first_name, u.last_name as provider_last_name,
         l.name as location_name, l.address, l.city, l.state
         FROM appointments a
         JOIN users u ON a.service_provider_id = u.id
         JOIN locations l ON a.location_id = l.id
         WHERE a.customer_id = ?
         ORDER BY a.appointment_date DESC, a.start_time DESC`,
        [userId]
      );
    } else if (userRole === 'service_provider') {
      appointments = await query<any[]>(
        `SELECT a.*, 
         u.first_name as customer_first_name, u.last_name as customer_last_name, u.phone as customer_phone,
         l.name as location_name
         FROM appointments a
         JOIN users u ON a.customer_id = u.id
         JOIN locations l ON a.location_id = l.id
         WHERE a.service_provider_id = ?
         ORDER BY a.appointment_date DESC, a.start_time DESC`,
        [userId]
      );
    } else if (userRole === 'manager' || userRole === 'admin') {
      appointments = await query<any[]>(
        `SELECT a.*, 
         c.first_name as customer_first_name, c.last_name as customer_last_name,
         p.first_name as provider_first_name, p.last_name as provider_last_name,
         l.name as location_name
         FROM appointments a
         JOIN users c ON a.customer_id = c.id
         JOIN users p ON a.service_provider_id = p.id
         JOIN locations l ON a.location_id = l.id
         ORDER BY a.appointment_date DESC, a.start_time DESC`
      );
    }
    
    res.json({ success: true, data: appointments });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to get appointments' });
  }
};

export const getAppointment = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    
    const appointments = await query<any[]>(
      `SELECT a.*, 
       c.first_name as customer_first_name, c.last_name as customer_last_name, c.email as customer_email, c.phone as customer_phone,
       p.first_name as provider_first_name, p.last_name as provider_last_name, p.specialty,
       l.name as location_name, l.address, l.city, l.state, l.zip_code
       FROM appointments a
       JOIN users c ON a.customer_id = c.id
       JOIN users p ON a.service_provider_id = p.id
       JOIN locations l ON a.location_id = l.id
       WHERE a.id = ?`,
      [id]
    );
    
    if (appointments.length === 0) {
      return res.status(404).json({ success: false, error: 'Appointment not found' });
    }
    
    res.json({ success: true, data: appointments[0] });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to get appointment' });
  }
};

export const updateAppointment = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const validatedData = updateAppointmentSchema.parse(req.body);
    
    // Build update query dynamically
    const updateFields: string[] = [];
    const updateValues: any[] = [];
    
    if (validatedData.appointmentDate) {
      updateFields.push('appointment_date = ?');
      updateValues.push(validatedData.appointmentDate);
    }
    if (validatedData.startTime) {
      updateFields.push('start_time = ?');
      updateValues.push(validatedData.startTime);
    }
    if (validatedData.endTime) {
      updateFields.push('end_time = ?');
      updateValues.push(validatedData.endTime);
    }
    if (validatedData.status) {
      updateFields.push('status = ?');
      updateValues.push(validatedData.status);
    }
    if (validatedData.notes !== undefined) {
      updateFields.push('notes = ?');
      updateValues.push(validatedData.notes);
    }
    
    if (updateFields.length === 0) {
      return res.status(400).json({ success: false, error: 'No fields to update' });
    }
    
    updateValues.push(id);
    
    await query(
      `UPDATE appointments SET ${updateFields.join(', ')} WHERE id = ?`,
      updateValues
    );
    
    res.json({ success: true, message: 'Appointment updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to update appointment' });
  }
};

export const cancelAppointment = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    
    await query(
      'UPDATE appointments SET status = ? WHERE id = ?',
      ['cancelled', id]
    );
    
    res.json({ success: true, message: 'Appointment cancelled successfully' });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to cancel appointment' });
  }
};

// Approve appointment (for providers and managers)
export const approveAppointment = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;
    const userRole = req.user?.role;
    
    // Check if user has permission to approve
    const appointments = await query<any[]>(
      `SELECT a.*, u.first_name, u.last_name, u.email 
       FROM appointments a 
       JOIN users u ON a.customer_id = u.id
       WHERE a.id = ?`,
      [id]
    );
    
    if (appointments.length === 0) {
      return res.status(404).json({ success: false, error: 'Appointment not found' });
    }
    
    const appointment = appointments[0];
    
    // Check authorization
    if (userRole === 'service_provider' && appointment.service_provider_id !== userId) {
      return res.status(403).json({ success: false, error: 'Not authorized to approve this appointment' });
    }
    
    // Update status to confirmed
    await query(
      'UPDATE appointments SET status = ?, updated_at = NOW() WHERE id = ?',
      ['confirmed', id]
    );
    
    // Create notification for customer
    await query(
      `INSERT INTO notifications (id, user_id, appointment_id, type, title, message, is_read, created_at) 
       VALUES (?, ?, ?, ?, ?, ?, FALSE, NOW())`,
      [
        uuidv4(),
        appointment.customer_id,
        id,
        'appointment_confirmed',
        'Appointment Confirmed',
        `Your appointment on ${new Date(appointment.appointment_date).toLocaleString()} has been confirmed.`,
      ]
    );
    
    res.json({
      success: true,
      message: 'Appointment approved successfully',
      data: { status: 'confirmed' },
    });
  } catch (error) {
    console.error('Approve appointment error:', error);
    res.status(500).json({ success: false, error: 'Failed to approve appointment' });
  }
};

// Reject appointment (for providers and managers)
export const rejectAppointment = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    const userId = req.user?.id;
    const userRole = req.user?.role;
    
    // Check if user has permission to reject
    const appointments = await query<any[]>(
      `SELECT a.*, u.first_name, u.last_name, u.email 
       FROM appointments a 
       JOIN users u ON a.customer_id = u.id
       WHERE a.id = ?`,
      [id]
    );
    
    if (appointments.length === 0) {
      return res.status(404).json({ success: false, error: 'Appointment not found' });
    }
    
    const appointment = appointments[0];
    
    // Check authorization
    if (userRole === 'service_provider' && appointment.service_provider_id !== userId) {
      return res.status(403).json({ success: false, error: 'Not authorized to reject this appointment' });
    }
    
    // Update status to cancelled
    await query(
      'UPDATE appointments SET status = ?, notes = ?, updated_at = NOW() WHERE id = ?',
      ['cancelled', reason || 'Rejected by provider', id]
    );
    
    // Create notification for customer
    await query(
      `INSERT INTO notifications (id, user_id, appointment_id, type, title, message, is_read, created_at) 
       VALUES (?, ?, ?, ?, ?, ?, FALSE, NOW())`,
      [
        uuidv4(),
        appointment.customer_id,
        id,
        'appointment_rejected',
        'Appointment Declined',
        `Your appointment on ${new Date(appointment.appointment_date).toLocaleString()} has been declined. ${reason ? 'Reason: ' + reason : ''}`,
      ]
    );
    
    res.json({
      success: true,
      message: 'Appointment rejected',
      data: { status: 'cancelled' },
    });
  } catch (error) {
    console.error('Reject appointment error:', error);
    res.status(500).json({ success: false, error: 'Failed to reject appointment' });
  }
};

// Reschedule appointment (for customers and managers)
export const rescheduleAppointment = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { appointmentDate, startTime, endTime, reason } = req.body;
    const userId = req.user?.id;
    const userRole = req.user?.role;
    
    // Validate new appointment data
    if (!appointmentDate || !startTime || !endTime) {
      return res.status(400).json({ 
        success: false, 
        error: 'New appointment date and time are required' 
      });
    }
    
    // Get existing appointment
    const appointments = await query<any[]>(
      `SELECT a.*, 
       c.first_name as customer_first_name, c.last_name as customer_last_name,
       p.first_name as provider_first_name, p.last_name as provider_last_name
       FROM appointments a 
       JOIN users c ON a.customer_id = c.id
       JOIN users p ON a.service_provider_id = p.id
       WHERE a.id = ?`,
      [id]
    );
    
    if (appointments.length === 0) {
      return res.status(404).json({ success: false, error: 'Appointment not found' });
    }
    
    const oldAppointment = appointments[0];
    
    // Check authorization (customer can reschedule their own, managers/admins can reschedule any)
    const canReschedule = 
      (userRole === 'customer' && oldAppointment.customer_id === userId) ||
      userRole === 'manager' ||
      userRole === 'admin';
    
    if (!canReschedule) {
      return res.status(403).json({ 
        success: false, 
        error: 'Not authorized to reschedule this appointment' 
      });
    }
    
    // Check if the appointment can be rescheduled (not cancelled or completed)
    if (oldAppointment.status === 'cancelled' || oldAppointment.status === 'completed') {
      return res.status(400).json({ 
        success: false, 
        error: `Cannot reschedule ${oldAppointment.status} appointment` 
      });
    }
    
    // Check working hours for the new date and time
    // Parse date string correctly to avoid timezone issues
    const [newYear, newMonth, newDay] = appointmentDate.split('-').map(Number);
    const newAppointmentDateObj = new Date(newYear, newMonth - 1, newDay);
    const newDayOfWeek = newAppointmentDateObj.getDay();
    
    const newWorkingHours = await query<any[]>(
      `SELECT * FROM working_hours 
       WHERE service_provider_id = ? 
       AND is_active = TRUE
       AND (
         (specific_date = ?) OR 
         (specific_date IS NULL AND day_of_week = ?)
       )
       ORDER BY specific_date DESC
       LIMIT 1`,
      [oldAppointment.service_provider_id, appointmentDate, newDayOfWeek]
    );
    
    if (newWorkingHours.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Service provider has not set working hours for this day',
      });
    }
    
    const newWorkingHour = newWorkingHours[0];
    const normalizeTime = (time: string) => time.substring(0, 5);
    
    const normalizedNewStart = normalizeTime(startTime);
    const normalizedNewEnd = normalizeTime(endTime);
    const normalizedProviderStart = normalizeTime(newWorkingHour.start_time);
    const normalizedProviderEnd = normalizeTime(newWorkingHour.end_time);
    
    if (normalizedNewStart < normalizedProviderStart || normalizedNewEnd > normalizedProviderEnd) {
      return res.status(400).json({
        success: false,
        error: `Provider is only available from ${normalizedProviderStart} to ${normalizedProviderEnd} on this day`,
        workingHours: {
          startTime: normalizedProviderStart,
          endTime: normalizedProviderEnd,
        },
      });
    }
    
    // Check for conflicting appointments on the new date/time
    const conflicts = await query<any[]>(
      `SELECT * FROM appointments 
       WHERE service_provider_id = ? 
       AND appointment_date = ? 
       AND status NOT IN ('cancelled')
       AND id != ?
       AND (
         (start_time <= ? AND end_time > ?) OR
         (start_time < ? AND end_time >= ?) OR
         (start_time >= ? AND end_time <= ?)
       )`,
      [
        oldAppointment.service_provider_id,
        appointmentDate,
        id,
        startTime, startTime,
        endTime, endTime,
        startTime, endTime
      ]
    );
    
    if (conflicts.length > 0) {
      return res.status(400).json({
        success: false,
        error: 'The new time slot conflicts with an existing appointment',
      });
    }
    
    // Check provider availability (time off)
    const timeOff = await query<any[]>(
      `SELECT * FROM time_off 
       WHERE service_provider_id = ? 
       AND ? BETWEEN start_date AND end_date`,
      [oldAppointment.service_provider_id, appointmentDate]
    );
    
    if (timeOff.length > 0) {
      return res.status(400).json({
        success: false,
        error: 'Provider is not available on the new date',
      });
    }
    
    // Cancel old appointment
    await query(
      'UPDATE appointments SET status = ?, notes = ?, updated_at = NOW() WHERE id = ?',
      ['rescheduled', `Rescheduled to ${appointmentDate} at ${startTime}. ${reason || ''}`, id]
    );
    
    // Create new appointment
    const newAppointmentId = uuidv4();
    await query(
      `INSERT INTO appointments 
       (id, customer_id, service_provider_id, location_id, appointment_date, start_time, end_time, notes, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        newAppointmentId,
        oldAppointment.customer_id,
        oldAppointment.service_provider_id,
        oldAppointment.location_id,
        appointmentDate,
        startTime,
        endTime,
        `Rescheduled from ${oldAppointment.appointment_date} at ${oldAppointment.start_time}. ${reason || ''}`,
        'pending'
      ]
    );
    
    // Send notifications
    try {
      // Notify customer
      await sendNotification(
        oldAppointment.customer_id,
        newAppointmentId,
        'Appointment Rescheduled',
        `Your appointment has been rescheduled to ${appointmentDate} at ${startTime}. ${reason ? 'Reason: ' + reason : ''}`,
        'reschedule_request'
      );
      
      // Notify provider
      await sendNotification(
        oldAppointment.service_provider_id,
        newAppointmentId,
        'Appointment Rescheduled',
        `Appointment with ${oldAppointment.customer_first_name} ${oldAppointment.customer_last_name} has been rescheduled to ${appointmentDate} at ${startTime}. ${reason ? 'Reason: ' + reason : ''}`,
        'reschedule_request'
      );
    } catch (notifError) {
      console.error('Error sending reschedule notifications:', notifError);
    }
    
    res.json({
      success: true,
      message: 'Appointment rescheduled successfully',
      data: {
        oldAppointmentId: id,
        newAppointmentId,
        newAppointmentDate: appointmentDate,
        newStartTime: startTime,
        newEndTime: endTime,
      },
    });
  } catch (error) {
    console.error('Reschedule appointment error:', error);
    res.status(500).json({ success: false, error: 'Failed to reschedule appointment' });
  }
};

// Complete appointment (for providers and managers)
export const completeAppointment = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;
    const userRole = req.user?.role;
    const { notes } = req.body;
    
    // Get appointment details
    const appointments = await query<any[]>(
      `SELECT a.*, u.first_name, u.last_name, u.email 
       FROM appointments a 
       JOIN users u ON a.customer_id = u.id
       WHERE a.id = ?`,
      [id]
    );
    
    if (appointments.length === 0) {
      return res.status(404).json({ success: false, error: 'Appointment not found' });
    }
    
    const appointment = appointments[0];
    
    // Check authorization - provider must be the assigned provider, or user must be manager/admin
    if (userRole === 'service_provider' && appointment.service_provider_id !== userId) {
      return res.status(403).json({ success: false, error: 'Not authorized to complete this appointment' });
    }
    
    // Check if appointment is in a completable state
    if (appointment.status === 'completed') {
      return res.status(400).json({ success: false, error: 'Appointment is already completed' });
    }
    
    if (appointment.status === 'cancelled') {
      return res.status(400).json({ success: false, error: 'Cannot complete a cancelled appointment' });
    }
    
    // Update status to completed
    await query(
      'UPDATE appointments SET status = ?, notes = ?, updated_at = NOW() WHERE id = ?',
      ['completed', notes || appointment.notes, id]
    );
    
    // Create notification for customer
    await query(
      `INSERT INTO notifications (id, user_id, appointment_id, type, title, message, is_read, created_at) 
       VALUES (?, ?, ?, ?, ?, ?, FALSE, NOW())`,
      [
        uuidv4(),
        appointment.customer_id,
        id,
        'appointment_confirmed',
        'Appointment Completed',
        `Your appointment on ${new Date(appointment.appointment_date).toLocaleDateString()} at ${appointment.start_time} has been marked as completed.`,
      ]
    );
    
    res.json({
      success: true,
      message: 'Appointment marked as completed successfully',
      data: { status: 'completed' },
    });
  } catch (error) {
    console.error('Complete appointment error:', error);
    res.status(500).json({ success: false, error: 'Failed to complete appointment' });
  }
};

// Get available time slots for a provider on a specific date
export const getAvailableTimeSlots = async (req: AuthRequest, res: Response) => {
  try {
    const { providerId, date } = req.query;
    
    if (!providerId || !date) {
      return res.status(400).json({
        success: false,
        error: 'Provider ID and date are required',
      });
    }
    
    // Check if provider exists
    const providers = await query<any[]>(
      'SELECT id FROM users WHERE id = ? AND role = ?',
      [providerId, 'service_provider']
    );
    
    if (providers.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Service provider not found',
      });
    }
    
    // Check for time off
    const timeOff = await query<any[]>(
      `SELECT * FROM time_off 
       WHERE service_provider_id = ? 
       AND ? BETWEEN start_date AND end_date`,
      [providerId, date]
    );
    
    if (timeOff.length > 0) {
      return res.json({
        success: true,
        data: {
          available: false,
          reason: 'Provider is not available on this date',
          timeOffType: timeOff[0].type,
        },
      });
    }
    
    // Get working hours
    // Parse date string correctly to avoid timezone issues
    // date format: YYYY-MM-DD
    const [year, month, day] = (date as string).split('-').map(Number);
    const dateObj = new Date(year, month - 1, day); // month is 0-indexed
    const dayOfWeek = dateObj.getDay();
    
    console.log(`[Available Slots] Checking for providerId: ${providerId}, date: ${date}, dayOfWeek: ${dayOfWeek}`);
    
    const workingHours = await query<any[]>(
      `SELECT * FROM working_hours 
       WHERE service_provider_id = ? 
       AND is_active = TRUE
       AND (
         (specific_date = ?) OR 
         (specific_date IS NULL AND day_of_week = ?)
       )
       ORDER BY specific_date DESC
       LIMIT 1`,
      [providerId, date, dayOfWeek]
    );
    
    console.log(`[Available Slots] Found working hours:`, workingHours.length > 0 ? {
      id: workingHours[0].id,
      start_time: workingHours[0].start_time,
      end_time: workingHours[0].end_time,
      day_of_week: workingHours[0].day_of_week,
      specific_date: workingHours[0].specific_date
    } : 'None');
    
    if (workingHours.length === 0) {
      return res.json({
        success: true,
        data: {
          available: false,
          reason: 'No working hours set for this day',
        },
      });
    }
    
    const workingHour = workingHours[0];
    const normalizeTime = (time: string) => time.substring(0, 5);
    
    // Get existing appointments for this date
    const existingAppointments = await query<any[]>(
      `SELECT start_time, end_time FROM appointments 
       WHERE service_provider_id = ? 
       AND appointment_date = ? 
       AND status NOT IN ('cancelled', 'rescheduled')
       ORDER BY start_time`,
      [providerId, date]
    );
    
    res.json({
      success: true,
      data: {
        available: true,
        workingHours: {
          startTime: normalizeTime(workingHour.start_time),
          endTime: normalizeTime(workingHour.end_time),
          dayOfWeek: workingHour.day_of_week,
          specificDate: workingHour.specific_date,
        },
        bookedSlots: existingAppointments.map(apt => ({
          startTime: normalizeTime(apt.start_time),
          endTime: normalizeTime(apt.end_time),
        })),
      },
    });
  } catch (error) {
    console.error('Get available time slots error:', error);
    res.status(500).json({ success: false, error: 'Failed to get available time slots' });
  }
};

