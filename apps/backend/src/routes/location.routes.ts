import express from 'express';
import {
  getLocations,
  getLocation,
  createLocation,
  updateLocation,
  deleteLocation,
  getProvidersByLocation,
} from '../controllers/location.controller';
import { authenticate, authorize } from '../middleware/auth';
import { UserRole } from '@appointment/shared';

const router = express.Router();

router.get('/', getLocations);
router.get('/:id', getLocation);
router.post('/', authenticate, authorize(UserRole.ADMIN, UserRole.MANAGER), createLocation);
router.put('/:id', authenticate, authorize(UserRole.ADMIN, UserRole.MANAGER), updateLocation);
router.delete('/:id', authenticate, authorize(UserRole.ADMIN, UserRole.MANAGER), deleteLocation);
router.get('/:locationId/providers', getProvidersByLocation);

export default router;

