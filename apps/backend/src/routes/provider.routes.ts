import express from 'express';
import {
  getWorkingHours,
  setWorkingHours,
  getTimeOff,
  createTimeOff,
  deleteTimeOff,
  getAvailableSlots,
} from '../controllers/provider.controller';
import { authenticate, authorize } from '../middleware/auth';
import { UserRole } from '@appointment/shared';

const router = express.Router();

router.get('/working-hours', authenticate, authorize(UserRole.SERVICE_PROVIDER), getWorkingHours);
router.get('/working-hours/:providerId', getWorkingHours);
router.post('/working-hours', authenticate, authorize(UserRole.SERVICE_PROVIDER), setWorkingHours);

router.get('/time-off', authenticate, authorize(UserRole.SERVICE_PROVIDER), getTimeOff);
router.get('/time-off/:providerId', getTimeOff);
router.post('/time-off', authenticate, authorize(UserRole.SERVICE_PROVIDER), createTimeOff);
router.delete('/time-off/:id', authenticate, authorize(UserRole.SERVICE_PROVIDER), deleteTimeOff);

router.get('/available-slots', getAvailableSlots);

export default router;

