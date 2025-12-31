import express from 'express';
import {
  getSettings,
  getSetting,
  upsertSetting,
  deleteSetting,
  getBookingConstraints,
} from '../controllers/settings.controller';
import { authenticate, authorize } from '../middleware/auth';
import { UserRole } from '@appointment/shared';

const router = express.Router();

// Public endpoint to get booking constraints (for booking pages)
router.get('/booking-constraints', getBookingConstraints);

// Get all settings with optional filters (managers and admins)
router.get('/', authenticate, authorize(UserRole.MANAGER, UserRole.ADMIN), getSettings);

// Get specific setting with hierarchy (managers and admins)
router.get('/:key', authenticate, authorize(UserRole.MANAGER, UserRole.ADMIN), getSetting);

// Create or update setting (managers and admins)
router.put('/:key', authenticate, authorize(UserRole.MANAGER, UserRole.ADMIN), upsertSetting);

// Delete setting (revert to parent level) - managers and admins
router.delete('/:key', authenticate, authorize(UserRole.MANAGER, UserRole.ADMIN), deleteSetting);

export default router;

