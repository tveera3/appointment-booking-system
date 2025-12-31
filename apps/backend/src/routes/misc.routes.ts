import express from 'express';
import {
  getNotifications,
  markNotificationAsRead,
  updateProviderAvailability,
  getProviderAvailability,
  searchProviders,
} from '../controllers/misc.controller';
import { authenticate, authorize } from '../middleware/auth';
import { UserRole } from '@appointment/shared';

const router = express.Router();

// Notifications
router.get('/notifications', authenticate, getNotifications);
router.put('/notifications/:id/read', authenticate, markNotificationAsRead);

// Provider availability
router.put('/availability', authenticate, authorize(UserRole.SERVICE_PROVIDER, UserRole.MANAGER), updateProviderAvailability);
router.get('/availability/:providerId', getProviderAvailability);

// Search
router.get('/search/providers', searchProviders);

export default router;

