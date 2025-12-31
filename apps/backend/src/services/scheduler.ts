import { query } from '../database/connection';
import { v4 as uuidv4 } from 'uuid';

/**
 * Scheduler Service
 * Handles background tasks like auto-confirmation and reminders
 * 
 * Configuration (Environment Variables):
 * - AUTO_CONFIRM_THRESHOLD: Minutes before appointment to auto-confirm (default: 60)
 * - REMINDER_THRESHOLD: Minutes before appointment to send reminder (default: 60)
 * - SCHEDULER_INTERVAL: Minutes between scheduler runs (default: 5)
 */

// Get configuration from environment variables with defaults
const getConfig = () => ({
  autoConfirmThreshold: parseInt(process.env.AUTO_CONFIRM_THRESHOLD || '60', 10),
  reminderThreshold: parseInt(process.env.REMINDER_THRESHOLD || '60', 10),
  schedulerInterval: parseInt(process.env.SCHEDULER_INTERVAL || '5', 10),
});

// Auto-confirm appointments within configured threshold
export async function autoConfirmUpcomingAppointments() {
  try {
    const config = getConfig();
    const now = new Date();
    const thresholdFromNow = new Date(now.getTime() + config.autoConfirmThreshold * 60 * 1000);
    
    console.log(`[Auto-Confirm] Checking appointments within ${config.autoConfirmThreshold} minutes`);
    
    // Find pending appointments that are within the configured threshold
    const appointments = await query<any[]>(
      `SELECT a.*, u.email, u.first_name, u.last_name 
       FROM appointments a
       JOIN users u ON a.customer_id = u.id
       WHERE a.status = 'pending' 
       AND a.appointment_date >= ?
       AND a.appointment_date <= ?`,
      [now, thresholdFromNow]
    );
    
    if (appointments.length === 0) {
      console.log('[Auto-Confirm] No appointments to auto-confirm');
      return { confirmed: 0 };
    }
    
    console.log(`[Auto-Confirm] Found ${appointments.length} appointments to auto-confirm`);
    
    // Auto-confirm each appointment
    for (const appointment of appointments) {
      await query(
        `UPDATE appointments 
         SET status = 'confirmed', updated_at = NOW() 
         WHERE id = ?`,
        [appointment.id]
      );
      
      // Create notification
      await createNotification({
        userId: appointment.customer_id,
        appointmentId: appointment.id,
        type: 'appointment_confirmed',
        title: 'Appointment Auto-Confirmed',
        message: `Your appointment on ${new Date(appointment.appointment_date).toLocaleString()} has been automatically confirmed.`,
      });
      
      // Notify provider too
      await createNotification({
        userId: appointment.service_provider_id,
        appointmentId: appointment.id,
        type: 'appointment_confirmed',
        title: 'Appointment Auto-Confirmed',
        message: `Appointment with ${appointment.first_name} ${appointment.last_name} on ${new Date(appointment.appointment_date).toLocaleString()} has been automatically confirmed.`,
      });
      
      console.log(`[Auto-Confirm] Confirmed appointment ${appointment.id}`);
    }
    
    return { confirmed: appointments.length };
  } catch (error) {
    console.error('[Auto-Confirm] Error:', error);
    throw error;
  }
}

// Send reminders for appointments before configured threshold
export async function sendAppointmentReminders() {
  try {
    const config = getConfig();
    const now = new Date();
    const reminderTime = new Date(now.getTime() + config.reminderThreshold * 60 * 1000);
    const reminderTimeBuffer = new Date(now.getTime() + (config.reminderThreshold - 5) * 60 * 1000);
    
    console.log(`[Reminders] Checking appointments ${config.reminderThreshold} minutes before`);
    
    // Find confirmed appointments within reminder window (e.g., 55-60 minutes away to send once)
    const appointments = await query<any[]>(
      `SELECT a.*, 
              c.email as customer_email, c.first_name as customer_first_name, c.last_name as customer_last_name,
              p.email as provider_email, p.first_name as provider_first_name, p.last_name as provider_last_name,
              l.name as location_name, l.address as location_address
       FROM appointments a
       JOIN users c ON a.customer_id = c.id
       JOIN users p ON a.service_provider_id = p.id
       LEFT JOIN locations l ON a.location_id = l.id
       WHERE a.status = 'confirmed' 
       AND a.appointment_date >= ?
       AND a.appointment_date <= ?
       AND NOT EXISTS (
         SELECT 1 FROM notifications n 
         WHERE n.appointment_id = a.id 
         AND n.type = 'appointment_reminder'
         AND n.created_at > DATE_SUB(NOW(), INTERVAL 2 HOUR)
       )`,
      [reminderTimeBuffer, reminderTime]
    );
    
    if (appointments.length === 0) {
      console.log('[Reminders] No reminders to send');
      return { sent: 0 };
    }
    
    console.log(`[Reminders] Sending ${appointments.length} reminders`);
    
    for (const appointment of appointments) {
      const appointmentTime = new Date(appointment.appointment_date).toLocaleString();
      const location = appointment.location_name 
        ? `at ${appointment.location_name}, ${appointment.location_address}`
        : '';
      
      const reminderText = config.reminderThreshold === 60 
        ? 'in 1 hour' 
        : `in ${config.reminderThreshold} minutes`;
      
      // Send reminder to customer
      await createNotification({
        userId: appointment.customer_id,
        appointmentId: appointment.id,
        type: 'appointment_reminder',
        title: 'Appointment Reminder',
        message: `Reminder: You have an appointment ${reminderText} (${appointmentTime}) with ${appointment.provider_first_name} ${appointment.provider_last_name} ${location}. Please confirm your attendance.`,
      });
      
      // Send reminder to provider
      await createNotification({
        userId: appointment.service_provider_id,
        appointmentId: appointment.id,
        type: 'appointment_reminder',
        title: 'Upcoming Appointment',
        message: `Reminder: You have an appointment ${reminderText} (${appointmentTime}) with ${appointment.customer_first_name} ${appointment.customer_last_name} ${location}.`,
      });
      
      console.log(`[Reminders] Sent reminder for appointment ${appointment.id}`);
    }
    
    return { sent: appointments.length };
  } catch (error) {
    console.error('[Reminders] Error:', error);
    throw error;
  }
}

// Check for appointments that need approval
export async function notifyPendingApprovals() {
  try {
    const config = getConfig();
    // Find pending appointments that are more than the threshold away and haven't been notified recently
    const thresholdFromNow = new Date(Date.now() + config.autoConfirmThreshold * 60 * 1000);
    
    const appointments = await query<any[]>(
      `SELECT a.*, 
              c.first_name as customer_first_name, c.last_name as customer_last_name,
              p.id as provider_id, p.email as provider_email, p.first_name as provider_first_name,
              m.id as manager_id, m.email as manager_email
       FROM appointments a
       JOIN users c ON a.customer_id = c.id
       JOIN users p ON a.service_provider_id = p.id
       LEFT JOIN users m ON p.business_id = m.business_id AND m.role = 'manager'
       WHERE a.status = 'pending' 
       AND a.appointment_date > ?
       AND NOT EXISTS (
         SELECT 1 FROM notifications n 
         WHERE n.appointment_id = a.id 
         AND n.type = 'approval_required'
         AND n.created_at > DATE_SUB(NOW(), INTERVAL 1 HOUR)
       )`,
      [thresholdFromNow]
    );
    
    if (appointments.length === 0) {
      console.log('[Approvals] No pending approvals to notify');
      return { notified: 0 };
    }
    
    console.log(`[Approvals] Notifying about ${appointments.length} pending appointments`);
    
    for (const appointment of appointments) {
      const appointmentTime = new Date(appointment.appointment_date).toLocaleString();
      
      // Notify provider
      await createNotification({
        userId: appointment.provider_id,
        appointmentId: appointment.id,
        type: 'approval_required',
        title: 'Appointment Approval Required',
        message: `New appointment request from ${appointment.customer_first_name} ${appointment.customer_last_name} for ${appointmentTime}. Please review and approve.`,
      });
      
      // Notify manager if exists
      if (appointment.manager_id) {
        await createNotification({
          userId: appointment.manager_id,
          appointmentId: appointment.id,
          type: 'approval_required',
          title: 'Appointment Approval Required',
          message: `New appointment request for ${appointment.provider_first_name} from ${appointment.customer_first_name} ${appointment.customer_last_name} for ${appointmentTime}.`,
        });
      }
      
      console.log(`[Approvals] Notified about appointment ${appointment.id}`);
    }
    
    return { notified: appointments.length };
  } catch (error) {
    console.error('[Approvals] Error:', error);
    throw error;
  }
}

// Helper function to create notifications
async function createNotification(data: {
  userId: string;
  appointmentId: string;
  type: string;
  title: string;
  message: string;
}) {
  try {
    await query(
      `INSERT INTO notifications (id, user_id, appointment_id, type, title, message, is_read, created_at) 
       VALUES (?, ?, ?, ?, ?, ?, FALSE, NOW())`,
      [uuidv4(), data.userId, data.appointmentId, data.type, data.title, data.message]
    );
  } catch (error) {
    console.error('[Notifications] Error creating notification:', error);
  }
}

// Main scheduler function - runs all tasks
export async function runScheduledTasks() {
  console.log(`\n[Scheduler] Running scheduled tasks at ${new Date().toISOString()}`);
  
  try {
    // Run all tasks in parallel
    const [autoConfirm, reminders, approvals] = await Promise.all([
      autoConfirmUpcomingAppointments(),
      sendAppointmentReminders(),
      notifyPendingApprovals(),
    ]);
    
    console.log('[Scheduler] Task summary:', {
      autoConfirmed: autoConfirm.confirmed,
      remindersSent: reminders.sent,
      approvalsNotified: approvals.notified,
    });
    
    return {
      success: true,
      autoConfirmed: autoConfirm.confirmed,
      remindersSent: reminders.sent,
      approvalsNotified: approvals.notified,
    };
  } catch (error) {
    console.error('[Scheduler] Error running tasks:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

// Start the scheduler with configurable interval
export function startScheduler() {
  const config = getConfig();
  console.log('[Scheduler] Starting appointment scheduler...');
  console.log(`[Scheduler] Configuration:`, {
    autoConfirmThreshold: `${config.autoConfirmThreshold} minutes`,
    reminderThreshold: `${config.reminderThreshold} minutes`,
    schedulerInterval: `${config.schedulerInterval} minutes`,
  });
  
  // Run immediately
  runScheduledTasks();
  
  // Run at configured interval
  setInterval(runScheduledTasks, config.schedulerInterval * 60 * 1000);
  
  console.log(`[Scheduler] Scheduler started (runs every ${config.schedulerInterval} minutes)`);
}

