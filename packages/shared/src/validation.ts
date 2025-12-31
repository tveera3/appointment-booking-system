import { z } from 'zod';
import { UserRole, AppointmentStatus, AvailabilityStatus } from './types';

// User schemas
export const registerUserSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  phone: z.string().regex(/^\+?[\d\s-()]+$/, 'Invalid phone number'),
  role: z.nativeEnum(UserRole),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const updateUserSchema = z.object({
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
  phone: z.string().regex(/^\+?[\d\s-()]+$/).optional(),
  specialty: z.string().optional(),
  bio: z.string().optional(),
});

// Location schemas
export const createLocationSchema = z.object({
  name: z.string().min(1, 'Location name is required'),
  address: z.string().min(1, 'Address is required'),
  city: z.string().min(1, 'City is required'),
  state: z.string().min(2, 'State is required'),
  zipCode: z.string().min(5, 'Valid zip code is required'),
  phone: z.string().regex(/^\+?[\d\s-()]+$/).optional(),
  businessIds: z.array(z.string().uuid()).min(1, 'At least one business must be selected'),
});

// Appointment schemas
export const createAppointmentSchema = z.object({
  serviceProviderId: z.string().uuid('Invalid service provider ID'),
  locationId: z.string().uuid('Invalid location ID'),
  appointmentDate: z.string().refine((date) => !isNaN(Date.parse(date)), {
    message: 'Invalid date format',
  }),
  startTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, 'Invalid time format (HH:MM)'),
  endTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, 'Invalid time format (HH:MM)'),
  notes: z.string().optional(),
});

export const updateAppointmentSchema = z.object({
  appointmentDate: z.string().refine((date) => !isNaN(Date.parse(date))).optional(),
  startTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/).optional(),
  endTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/).optional(),
  status: z.nativeEnum(AppointmentStatus).optional(),
  notes: z.string().optional(),
});

// Working hours schema
export const createWorkingHoursSchema = z.object({
  dayOfWeek: z.number().min(0).max(6).optional(), // Optional for specific date overrides
  specificDate: z.string().refine((date) => !date || !isNaN(Date.parse(date)), {
    message: 'Invalid specific date format'
  }).optional(), // For date-specific hours (e.g., holidays)
  startTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, {
    message: 'Invalid time format. Use HH:MM (24-hour format)'
  }),
  endTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, {
    message: 'Invalid time format. Use HH:MM (24-hour format)'
  }),
  isActive: z.boolean().default(true),
}).refine((data) => {
  // Must have either dayOfWeek or specificDate
  return data.dayOfWeek !== undefined || data.specificDate !== undefined;
}, {
  message: 'Either dayOfWeek or specificDate must be provided',
}).refine((data) => {
  // Validate that end time is after start time
  const [startHour, startMin] = data.startTime.split(':').map(Number);
  const [endHour, endMin] = data.endTime.split(':').map(Number);
  const startMinutes = startHour * 60 + startMin;
  const endMinutes = endHour * 60 + endMin;
  return endMinutes > startMinutes;
}, {
  message: 'End time must be after start time',
  path: ['endTime'],
});

// Time off schema
export const createTimeOffSchema = z.object({
  startDate: z.string().refine((date) => !isNaN(Date.parse(date)), {
    message: 'Invalid start date format'
  }),
  endDate: z.string().refine((date) => !isNaN(Date.parse(date)), {
    message: 'Invalid end date format'
  }),
  reason: z.string().optional(),
  type: z.enum(['vacation', 'break', 'holiday']),
}).refine((data) => {
  const start = new Date(data.startDate);
  const end = new Date(data.endDate);
  return end >= start;
}, {
  message: 'End date must be after or equal to start date',
  path: ['endDate'],
});

// Provider availability schema
export const updateAvailabilitySchema = z.object({
  locationId: z.string().uuid(),
  status: z.nativeEnum(AvailabilityStatus),
});

// Business schema (renamed from Business Owner)
export const createBusinessSchema = z.object({
  name: z.string().min(1, 'Business name is required'),
  type: z.enum(['individual_services', 'facility_booking', 'other']),
  description: z.string().optional(),
});

// Provider business-location assignment schema
export const assignProviderSchema = z.object({
  providerId: z.string().uuid('Invalid provider ID'),
  assignments: z.array(z.object({
    businessId: z.string().uuid('Invalid business ID'),
    locationId: z.string().uuid('Invalid location ID'),
    isPrimary: z.boolean().default(false),
  })).min(1, 'At least one business-location assignment is required'),
});

export type RegisterUserInput = z.infer<typeof registerUserSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type CreateLocationInput = z.infer<typeof createLocationSchema>;
export type CreateAppointmentInput = z.infer<typeof createAppointmentSchema>;
export type UpdateAppointmentInput = z.infer<typeof updateAppointmentSchema>;
export type CreateWorkingHoursInput = z.infer<typeof createWorkingHoursSchema>;
export type CreateTimeOffInput = z.infer<typeof createTimeOffSchema>;
export type UpdateAvailabilityInput = z.infer<typeof updateAvailabilitySchema>;
export type CreateBusinessInput = z.infer<typeof createBusinessSchema>;
export type AssignProviderInput = z.infer<typeof assignProviderSchema>;
// Keep backward compatibility
export type CreateBusinessOwnerInput = CreateBusinessInput;

