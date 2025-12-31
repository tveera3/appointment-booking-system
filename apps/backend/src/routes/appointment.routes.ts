import express from 'express';
import {
  createAppointment,
  getAppointments,
  getAppointment,
  updateAppointment,
  cancelAppointment,
  approveAppointment,
  rejectAppointment,
  rescheduleAppointment,
  completeAppointment,
  getAvailableTimeSlots,
} from '../controllers/appointment.controller';
import { authenticate, authorize } from '../middleware/auth';
import { UserRole } from '@appointment/shared';

const router = express.Router();

// Get available time slots (must be before /:id routes)
router.get('/available-slots', authenticate, getAvailableTimeSlots);

router.post('/', authenticate, authorize(UserRole.CUSTOMER), createAppointment);
router.get('/', authenticate, getAppointments);
router.get('/:id', authenticate, getAppointment);
router.put('/:id', authenticate, updateAppointment);
router.delete('/:id', authenticate, cancelAppointment);

// Approval actions for providers and managers
router.put('/:id/approve', authenticate, authorize(UserRole.SERVICE_PROVIDER, UserRole.MANAGER, UserRole.ADMIN), approveAppointment);
router.put('/:id/reject', authenticate, authorize(UserRole.SERVICE_PROVIDER, UserRole.MANAGER, UserRole.ADMIN), rejectAppointment);

// Complete action for providers and managers
router.put('/:id/complete', authenticate, authorize(UserRole.SERVICE_PROVIDER, UserRole.MANAGER, UserRole.ADMIN), completeAppointment);

// Reschedule action for customers and managers
router.put('/:id/reschedule', authenticate, authorize(UserRole.CUSTOMER, UserRole.MANAGER, UserRole.ADMIN), rescheduleAppointment);

export default router;

