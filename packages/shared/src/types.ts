export enum UserRole {
  CUSTOMER = 'customer',
  SERVICE_PROVIDER = 'service_provider',
  MANAGER = 'manager',
  ADMIN = 'admin',
}

export enum AppointmentStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  RESCHEDULED = 'rescheduled',
}

export enum AvailabilityStatus {
  AVAILABLE = 'available',
  UNAVAILABLE = 'unavailable',
  ON_BREAK = 'on_break',
  ON_VACATION = 'on_vacation',
}

export enum DayOfWeek {
  SUNDAY = 0,
  MONDAY = 1,
  TUESDAY = 2,
  WEDNESDAY = 3,
  THURSDAY = 4,
  FRIDAY = 5,
  SATURDAY = 6,
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

export interface Customer extends User {
  role: UserRole.CUSTOMER;
}

export interface ServiceProvider extends User {
  role: UserRole.SERVICE_PROVIDER;
  specialty?: string;
  businessId?: string;
  locationId?: string;
  bio?: string;
}

export interface Manager extends User {
  role: UserRole.MANAGER;
  businessId?: string;
  locationId?: string;
}

export interface Admin extends User {
  role: UserRole.ADMIN;
}

export interface Location {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  phone: string;
  businessId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Appointment {
  id: string;
  customerId: string;
  serviceProviderId: string;
  locationId: string;
  appointmentDate: Date;
  startTime: string;
  endTime: string;
  status: AppointmentStatus;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface WorkingHours {
  id: string;
  serviceProviderId: string;
  dayOfWeek: DayOfWeek;
  startTime: string;
  endTime: string;
  isActive: boolean;
}

export interface TimeOff {
  id: string;
  serviceProviderId: string;
  startDate: Date;
  endDate: Date;
  reason?: string;
  type: 'vacation' | 'break' | 'holiday';
  createdAt: Date;
  updatedAt: Date;
}

export interface ProviderAvailability {
  id: string;
  serviceProviderId: string;
  locationId: string;
  status: AvailabilityStatus;
  updatedAt: Date;
}

export interface Notification {
  id: string;
  userId: string;
  message: string;
  type: 'appointment_reminder' | 'vacation_conflict' | 'reschedule_request' | 'general';
  isRead: boolean;
  createdAt: Date;
}

export interface BusinessOwner {
  id: string;
  name: string;
  type: 'individual_services' | 'facility_booking' | 'other';
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

