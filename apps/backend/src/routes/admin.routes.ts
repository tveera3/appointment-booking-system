import express from 'express';
import {
  getBusinesses,
  createBusiness,
  updateBusiness,
  deleteBusiness,
  getUsers,
  deleteUser,
  createUser,
  updateUserStatus,
  changeUserRole,
} from '../controllers/admin.controller';
import { authenticate, authorize } from '../middleware/auth';
import { UserRole } from '@appointment/shared';

const router = express.Router();

// Business management
router.get('/businesses', authenticate, authorize(UserRole.ADMIN, UserRole.MANAGER), getBusinesses);
router.post('/businesses', authenticate, authorize(UserRole.ADMIN, UserRole.MANAGER), createBusiness);
router.put('/businesses/:id', authenticate, authorize(UserRole.ADMIN, UserRole.MANAGER), updateBusiness);
router.delete('/businesses/:id', authenticate, authorize(UserRole.ADMIN, UserRole.MANAGER), deleteBusiness);

// User management (managers and admins)
router.get('/users', authenticate, authorize(UserRole.ADMIN, UserRole.MANAGER), getUsers);
router.post('/users', authenticate, authorize(UserRole.ADMIN, UserRole.MANAGER), createUser); // Create users (managers can't create admins)
router.delete('/users/:id', authenticate, authorize(UserRole.ADMIN, UserRole.MANAGER), deleteUser); // Managers can delete users
router.put('/users/:id/status', authenticate, authorize(UserRole.ADMIN, UserRole.MANAGER), updateUserStatus);
router.put('/users/:id/role', authenticate, authorize(UserRole.ADMIN), changeUserRole);

export default router;

