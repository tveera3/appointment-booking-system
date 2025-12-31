# Architecture & Workflow Design

This document provides detailed architecture diagrams and workflow designs for all major features in the Appointment Booking System.

---

## Table of Contents

1. [System Architecture Overview](#system-architecture-overview)
2. [User Authentication Flow](#user-authentication-flow)
3. [Customer Appointment Booking Flow](#customer-appointment-booking-flow)
4. [Service Provider Schedule Management](#service-provider-schedule-management)
5. [Vacation Conflict Detection & Notification](#vacation-conflict-detection--notification)
6. [Manager Appointment Management](#manager-appointment-management)
7. [Admin User Management](#admin-user-management)
8. [Search & Discovery Flow](#search--discovery-flow)
9. [Real-time Availability Calculation](#real-time-availability-calculation)
10. [Database Architecture](#database-architecture)
11. [API Request Flow](#api-request-flow)

---

## System Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                                 │
├─────────────────────────────────┬───────────────────────────────────┤
│                                 │                                   │
│   ┌─────────────────────┐      │      ┌─────────────────────┐    │
│   │   Web Application   │      │      │  Mobile Application │    │
│   │   (React + Vite)    │      │      │  (React Native +    │    │
│   │                     │      │      │       Expo)         │    │
│   │  - Tailwind CSS     │      │      │                     │    │
│   │  - React Router     │      │      │  - Native UI        │    │
│   │  - Zustand Store    │      │      │  - React Navigation │    │
│   │  - Axios HTTP       │      │      │  - Secure Storage   │    │
│   └──────────┬──────────┘      │      └──────────┬──────────┘    │
│              │                  │                 │                │
│              └──────────────────┴─────────────────┘                │
│                                 │                                   │
│                          HTTP/HTTPS (REST API)                     │
│                                 │                                   │
└─────────────────────────────────┼───────────────────────────────────┘
                                  │
┌─────────────────────────────────┼───────────────────────────────────┐
│                         SHARED LAYER                                 │
│                                 │                                   │
│   ┌─────────────────────────────────────────────────────────┐     │
│   │         @appointment/shared Package                      │     │
│   │                                                           │     │
│   │  - TypeScript Types & Interfaces                         │     │
│   │  - Zod Validation Schemas                                │     │
│   │  - Business Logic (Conflict Detection, Time Slots)       │     │
│   │  - Utility Functions (Date, API Response)                │     │
│   │  - Used by: Backend, Web, Mobile                         │     │
│   └─────────────────────────────────────────────────────────┘     │
│                                 │                                   │
└─────────────────────────────────┼───────────────────────────────────┘
                                  │
┌─────────────────────────────────┼───────────────────────────────────┐
│                         BACKEND LAYER                                │
│                                 │                                   │
│   ┌─────────────────────────────────────────────────────────┐     │
│   │              Express.js Application                      │     │
│   │                                                           │     │
│   │  ┌────────────────────────────────────────────────────┐ │     │
│   │  │         Middleware Stack                           │ │     │
│   │  │  - Helmet (Security Headers)                       │ │     │
│   │  │  - CORS (Cross-Origin)                             │ │     │
│   │  │  - Rate Limiting (100 req/15min)                   │ │     │
│   │  │  - Body Parser (JSON)                              │ │     │
│   │  │  - Authentication (JWT Verify)                     │ │     │
│   │  │  - Authorization (Role Check)                      │ │     │
│   │  │  - Validation (Zod)                                │ │     │
│   │  │  - Error Handler                                   │ │     │
│   │  └────────────────────────────────────────────────────┘ │     │
│   │                                                           │     │
│   │  ┌────────────────────────────────────────────────────┐ │     │
│   │  │         Route Handlers                             │ │     │
│   │  │                                                     │ │     │
│   │  │  /api/auth/*          - Authentication            │ │     │
│   │  │  /api/appointments/*   - Appointments              │ │     │
│   │  │  /api/providers/*      - Provider Management       │ │     │
│   │  │  /api/locations/*      - Location Management       │ │     │
│   │  │  /api/admin/*          - Admin Operations          │ │     │
│   │  │  /api/notifications    - Notifications             │ │     │
│   │  │  /api/search/*         - Search Operations         │ │     │
│   │  └────────────────────────────────────────────────────┘ │     │
│   │                                                           │     │
│   │  ┌────────────────────────────────────────────────────┐ │     │
│   │  │         Controllers                                │ │     │
│   │  │  - Business Logic Execution                        │ │     │
│   │  │  - Data Validation                                 │ │     │
│   │  │  - Database Operations                             │ │     │
│   │  │  - Response Formatting                             │ │     │
│   │  └────────────────────────────────────────────────────┘ │     │
│   │                                                           │     │
│   │  ┌────────────────────────────────────────────────────┐ │     │
│   │  │         Database Layer (MySQL2)                    │ │     │
│   │  │  - Connection Pool (10 connections)                │ │     │
│   │  │  - Parameterized Queries (SQL Injection Safe)      │ │     │
│   │  │  - Transaction Support                             │ │     │
│   │  └────────────────────────────────────────────────────┘ │     │
│   └─────────────────────────────────────────────────────────┘     │
│                                 │                                   │
└─────────────────────────────────┼───────────────────────────────────┘
                                  │
┌─────────────────────────────────┼───────────────────────────────────┐
│                       DATABASE LAYER                                 │
│                                 │                                   │
│   ┌─────────────────────────────────────────────────────────┐     │
│   │              MySQL Database                              │     │
│   │                                                           │     │
│   │  Tables:                                                  │     │
│   │  ├─ users                  (Authentication & Profiles)    │     │
│   │  ├─ business_owners         (Business Entities)           │     │
│   │  ├─ locations              (Physical Locations)          │     │
│   │  ├─ appointments            (Booking Records)             │     │
│   │  ├─ working_hours           (Provider Schedules)          │     │
│   │  ├─ time_off               (Vacations/Breaks)            │     │
│   │  ├─ provider_availability   (Real-time Status)            │     │
│   │  └─ notifications           (System Notifications)        │     │
│   │                                                           │     │
│   │  Features:                                                │     │
│   │  - Foreign Key Constraints                               │     │
│   │  - Indexed Columns (email, dates, status)               │     │
│   │  - Cascade Deletes                                       │     │
│   │  - ACID Transactions                                     │     │
│   └─────────────────────────────────────────────────────────┘     │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

---

## User Authentication Flow

### Registration Flow

```
┌─────────┐
│  User   │
└────┬────┘
     │
     │ 1. Fill Registration Form
     │    (email, password, name, phone, role)
     ▼
┌─────────────────┐
│  Web/Mobile UI  │
└────┬────────────┘
     │
     │ 2. Validate Input (Zod Schema)
     │    - Email format
     │    - Password strength (min 8 chars)
     │    - Phone format
     ▼
┌─────────────────┐
│   API Client    │
└────┬────────────┘
     │
     │ 3. POST /api/auth/register
     │    { email, password, firstName, lastName, phone, role }
     ▼
┌─────────────────────────────────────────────┐
│              Backend API                    │
│                                             │
│  4. Middleware Pipeline:                    │
│     ├─ Body Parser (JSON)                   │
│     ├─ Rate Limiter (check request count)   │
│     └─ Validation (Zod schema)              │
│                                             │
│  5. Controller Logic:                       │
│     ├─ Check if email exists in DB          │
│     │  SELECT * FROM users                  │
│     │  WHERE email = ?                      │
│     │                                       │
│     ├─ If exists → Return 400 error         │
│     │                                       │
│     ├─ Hash password (bcrypt, 10 rounds)    │
│     │                                       │
│     ├─ Generate UUID for user ID            │
│     │                                       │
│     ├─ Insert user into database            │
│     │  INSERT INTO users (...)              │
│     │                                       │
│     └─ Generate JWT token                   │
│        jwt.sign({ id, email, role })        │
│                                             │
└─────────────┬───────────────────────────────┘
              │
              │ 6. Response
              │    { success: true,
              │      data: { token, user } }
              ▼
┌─────────────────┐
│   API Client    │
└────┬────────────┘
     │
     │ 7. Store token
     │    - Web: localStorage
     │    - Mobile: SecureStore
     │
     │ 8. Update auth state (Zustand)
     ▼
┌─────────────────┐
│  Web/Mobile UI  │
└────┬────────────┘
     │
     │ 9. Navigate to Home/Dashboard
     ▼
┌─────────┐
│  User   │
└─────────┘
```

### Login Flow

```
┌─────────┐
│  User   │
└────┬────┘
     │
     │ 1. Enter Credentials
     │    (email, password)
     ▼
┌─────────────────┐
│  Web/Mobile UI  │
└────┬────────────┘
     │
     │ 2. POST /api/auth/login
     ▼
┌───────────────────────────────────────┐
│         Backend API                   │
│                                       │
│  3. Find user by email                │
│     SELECT * FROM users               │
│     WHERE email = ?                   │
│                                       │
│  4. Verify password                   │
│     bcrypt.compare(input, stored)     │
│                                       │
│  5. If valid → Generate JWT           │
│     If invalid → Return 401           │
│                                       │
│  6. Return token + user data          │
└───────────────┬───────────────────────┘
                │
                ▼
┌─────────────────┐
│   Store Token   │
│   Update State  │
└────┬────────────┘
     │
     ▼
┌─────────┐
│  Home   │
└─────────┘
```

### Protected Route Access

```
┌─────────┐
│  User   │
└────┬────┘
     │
     │ 1. Navigate to protected page
     ▼
┌─────────────────┐
│  Route Guard    │
│  (Frontend)     │
└────┬────────────┘
     │
     │ 2. Check if authenticated
     │    - Is token present?
     │    - Is token expired?
     ▼
    ╱ ╲
   ╱   ╲  Authenticated?
  ╱     ╲
 ╱_______╲
     │ No          Yes
     │              │
     │              │ 3. API Request with token
     │              │    Authorization: Bearer <token>
     │              ▼
     │    ┌─────────────────────────┐
     │    │     Backend API         │
     │    │                         │
     │    │  4. JWT Middleware:     │
     │    │     - Verify signature   │
     │    │     - Check expiration   │
     │    │     - Extract user info  │
     │    │                         │
     │    │  5. Authorization:       │
     │    │     - Check user role    │
     │    │     - Verify permissions │
     │    │                         │
     │    └───────────┬─────────────┘
     │                │
     │                ▼
     │               ╱ ╲
     │              ╱   ╲  Authorized?
     │             ╱     ╲
     │            ╱_______╲
     │                │ No        Yes
     │                │            │
     │                │            │ 6. Execute request
     │                │            │    Return data
     │                │            ▼
     │                │    ┌─────────────┐
     │                │    │   Success   │
     │                │    │   200 OK    │
     │                │    └─────────────┘
     │                │
     │                │ 7. Return 403
     │                ▼
     │         ┌──────────────┐
     │         │   Forbidden  │
     │         └──────────────┘
     │
     │ 8. Redirect to login
     ▼
┌──────────────┐
│  Login Page  │
└──────────────┘
```

---

## Customer Appointment Booking Flow

```
┌──────────┐
│ Customer │
└─────┬────┘
      │
      │ 1. Navigate to "Book Appointment"
      ▼
┌─────────────────────────────────────────────────────────┐
│                Step 1: Select Location                   │
│                                                          │
│  GET /api/locations                                      │
│  ┌────────────────────────────────────────────────┐    │
│  │  SELECT l.*, b.name as business_owner_name     │    │
│  │  FROM locations l                               │    │
│  │  JOIN business_owners b ON l.business_owner_id │    │
│  │  ORDER BY l.name                                │    │
│  └────────────────────────────────────────────────┘    │
│                                                          │
│  Display: Location cards with name, address, city       │
│  User selects: locationId                               │
└─────┬────────────────────────────────────────────────────┘
      │
      │ 2. Location selected
      ▼
┌─────────────────────────────────────────────────────────┐
│            Step 2: Select Service Provider               │
│                                                          │
│  GET /api/locations/:locationId/providers               │
│  ┌────────────────────────────────────────────────┐    │
│  │  SELECT u.id, u.first_name, u.last_name,      │    │
│  │         u.specialty, u.bio, pa.status          │    │
│  │  FROM users u                                   │    │
│  │  LEFT JOIN provider_availability pa            │    │
│  │    ON u.id = pa.service_provider_id            │    │
│  │  WHERE u.location_id = ?                       │    │
│  │    AND u.role = 'service_provider'             │    │
│  └────────────────────────────────────────────────┘    │
│                                                          │
│  Display: Provider cards with:                          │
│  - Name, specialty, bio                                 │
│  - Availability status badge                            │
│  User selects: serviceProviderId                        │
└─────┬────────────────────────────────────────────────────┘
      │
      │ 3. Provider selected
      ▼
┌─────────────────────────────────────────────────────────┐
│              Step 3: Select Date                         │
│                                                          │
│  UI: Date picker (min: today, max: +6 months)           │
│  User selects: appointmentDate                          │
└─────┬────────────────────────────────────────────────────┘
      │
      │ 4. Date selected
      ▼
┌─────────────────────────────────────────────────────────┐
│         Step 4: Get Available Time Slots                 │
│                                                          │
│  GET /api/providers/available-slots                     │
│      ?providerId=xxx&date=2024-01-15                    │
│                                                          │
│  Backend Logic:                                          │
│  ┌────────────────────────────────────────────────┐    │
│  │  1. Get day of week from date                  │    │
│  │                                                 │    │
│  │  2. Query working hours:                       │    │
│  │     SELECT * FROM working_hours                │    │
│  │     WHERE service_provider_id = ?              │    │
│  │       AND day_of_week = ?                      │    │
│  │       AND is_active = true                     │    │
│  │                                                 │    │
│  │  3. Check for time off:                        │    │
│  │     SELECT * FROM time_off                     │    │
│  │     WHERE service_provider_id = ?              │    │
│  │       AND ? BETWEEN start_date AND end_date    │    │
│  │                                                 │    │
│  │  4. Get existing appointments:                 │    │
│  │     SELECT * FROM appointments                 │    │
│  │     WHERE service_provider_id = ?              │    │
│  │       AND appointment_date = ?                 │    │
│  │       AND status != 'cancelled'                │    │
│  │                                                 │    │
│  │  5. Calculate available slots:                 │    │
│  │     - Start from working_hours.start_time      │    │
│  │     - Generate 30-min slots                    │    │
│  │     - Exclude booked slots                     │    │
│  │     - Return available slots                   │    │
│  │                                                 │    │
│  │  Example: ["09:00", "09:30", "14:00", ...]    │    │
│  └────────────────────────────────────────────────┘    │
│                                                          │
│  Display: Grid of available time slots                  │
│  User selects: startTime                                │
└─────┬────────────────────────────────────────────────────┘
      │
      │ 5. Time slot selected
      ▼
┌─────────────────────────────────────────────────────────┐
│          Step 5: Add Notes (Optional)                    │
│                                                          │
│  UI: Text area for additional notes/requests            │
│  User enters: notes (optional)                          │
└─────┬────────────────────────────────────────────────────┘
      │
      │ 6. Click "Confirm Booking"
      ▼
┌─────────────────────────────────────────────────────────┐
│             POST /api/appointments                       │
│                                                          │
│  Request Body:                                           │
│  {                                                       │
│    serviceProviderId: "uuid",                           │
│    locationId: "uuid",                                  │
│    appointmentDate: "2024-01-15",                       │
│    startTime: "10:00",                                  │
│    endTime: "10:30",  // Auto-calculated                │
│    notes: "..."                                         │
│  }                                                       │
│                                                          │
│  Backend Validation:                                     │
│  ┌────────────────────────────────────────────────┐    │
│  │  1. Authenticate customer (JWT)                │    │
│  │                                                 │    │
│  │  2. Validate input (Zod schema)                │    │
│  │                                                 │    │
│  │  3. Verify provider exists                     │    │
│  │                                                 │    │
│  │  4. Check time off conflicts:                  │    │
│  │     SELECT * FROM time_off                     │    │
│  │     WHERE service_provider_id = ?              │    │
│  │       AND ? BETWEEN start_date AND end_date    │    │
│  │                                                 │    │
│  │  5. Check appointment conflicts:               │    │
│  │     - Get all appointments on same date        │    │
│  │     - Check for time overlaps                  │    │
│  │     - Use AppointmentBusinessLogic             │    │
│  │                                                 │    │
│  │  6. If all checks pass:                        │    │
│  │     INSERT INTO appointments                   │    │
│  │     (id, customer_id, service_provider_id,     │    │
│  │      location_id, appointment_date,            │    │
│  │      start_time, end_time, notes, status)      │    │
│  │     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending') │    │
│  │                                                 │    │
│  │  7. Return success response                    │    │
│  └────────────────────────────────────────────────┘    │
└─────┬────────────────────────────────────────────────────┘
      │
      │ 7. Success Response
      │    { success: true, data: { id, ... } }
      ▼
┌─────────────────────────────────────────────────────────┐
│            UI: Success Message                           │
│                                                          │
│  "Appointment booked successfully!"                      │
│  - Show booking details                                  │
│  - Button: "View My Appointments"                        │
│  - Navigate to appointments list                         │
└─────┬────────────────────────────────────────────────────┘
      │
      ▼
┌──────────────────┐
│  Appointments    │
│  List Page       │
└──────────────────┘
```

---

## Service Provider Schedule Management

### Setting Working Hours

```
┌──────────────────┐
│ Service Provider │
└────────┬─────────┘
         │
         │ 1. Navigate to "Manage Schedule"
         ▼
┌─────────────────────────────────────────────────────────┐
│              GET /api/providers/working-hours            │
│                                                          │
│  SELECT * FROM working_hours                             │
│  WHERE service_provider_id = ?                          │
│  ORDER BY day_of_week                                   │
└─────┬────────────────────────────────────────────────────┘
      │
      │ 2. Display current schedule
      │    Monday:    09:00 - 17:00 [Active]
      │    Tuesday:   09:00 - 17:00 [Active]
      │    Wednesday: Closed
      │    ...
      ▼
┌─────────────────────────────────────────────────────────┐
│            UI: Working Hours Form                        │
│                                                          │
│  For each day:                                           │
│  ┌────────────────────────────────────────────────┐    │
│  │  Day: [Dropdown: Mon, Tue, Wed, ...]          │    │
│  │  Start Time: [Time picker: HH:MM]              │    │
│  │  End Time: [Time picker: HH:MM]                │    │
│  │  Active: [Checkbox]                             │    │
│  │  [Save Button]                                  │    │
│  └────────────────────────────────────────────────┘    │
└─────┬────────────────────────────────────────────────────┘
      │
      │ 3. Click Save
      ▼
┌─────────────────────────────────────────────────────────┐
│         POST /api/providers/working-hours                │
│                                                          │
│  {                                                       │
│    dayOfWeek: 1,  // Monday                            │
│    startTime: "09:00",                                  │
│    endTime: "17:00",                                    │
│    isActive: true                                       │
│  }                                                       │
│                                                          │
│  Backend Logic:                                          │
│  ┌────────────────────────────────────────────────┐    │
│  │  1. Check if record exists:                    │    │
│  │     SELECT id FROM working_hours               │    │
│  │     WHERE service_provider_id = ?              │    │
│  │       AND day_of_week = ?                      │    │
│  │                                                 │    │
│  │  2. If exists → UPDATE                         │    │
│  │     UPDATE working_hours                       │    │
│  │     SET start_time = ?, end_time = ?,          │    │
│  │         is_active = ?                          │    │
│  │     WHERE id = ?                               │    │
│  │                                                 │    │
│  │  3. If not exists → INSERT                     │    │
│  │     INSERT INTO working_hours                  │    │
│  │     (id, service_provider_id, day_of_week,     │    │
│  │      start_time, end_time, is_active)          │    │
│  │     VALUES (?, ?, ?, ?, ?, ?)                  │    │
│  └────────────────────────────────────────────────┘    │
└─────┬────────────────────────────────────────────────────┘
      │
      ▼
┌─────────────────┐
│  Success: ✓     │
│  Schedule saved │
└─────────────────┘
```

### Setting Time Off (Vacation/Break)

```
┌──────────────────┐
│ Service Provider │
└────────┬─────────┘
         │
         │ 1. Click "Add Time Off"
         ▼
┌─────────────────────────────────────────────────────────┐
│              UI: Time Off Form                           │
│                                                          │
│  ┌────────────────────────────────────────────────┐    │
│  │  Start Date: [Date picker]                     │    │
│  │  End Date: [Date picker]                       │    │
│  │  Type: [Dropdown: Vacation, Break, Holiday]    │    │
│  │  Reason: [Text area - optional]                │    │
│  │  [Save Button]                                  │    │
│  └────────────────────────────────────────────────┘    │
└─────┬────────────────────────────────────────────────────┘
      │
      │ 2. Click Save
      ▼
┌─────────────────────────────────────────────────────────────────┐
│              POST /api/providers/time-off                        │
│                                                                  │
│  {                                                               │
│    startDate: "2024-02-01",                                     │
│    endDate: "2024-02-07",                                       │
│    type: "vacation",                                            │
│    reason: "Family vacation"                                    │
│  }                                                               │
│                                                                  │
│  Backend Logic:                                                  │
│  ┌──────────────────────────────────────────────────────┐      │
│  │  1. Insert time off record:                          │      │
│  │     INSERT INTO time_off                             │      │
│  │     (id, service_provider_id, start_date,            │      │
│  │      end_date, reason, type)                         │      │
│  │     VALUES (?, ?, ?, ?, ?, ?)                        │      │
│  │                                                       │      │
│  │  2. Check for affected appointments:                 │      │
│  │     SELECT a.*, u.email, u.first_name, u.last_name   │      │
│  │     FROM appointments a                              │      │
│  │     JOIN users u ON a.customer_id = u.id             │      │
│  │     WHERE a.service_provider_id = ?                  │      │
│  │       AND a.appointment_date                         │      │
│  │           BETWEEN ? AND ?                            │      │
│  │       AND a.status NOT IN ('cancelled', 'completed') │      │
│  │                                                       │      │
│  │  3. For each affected appointment:                   │      │
│  │     - Create notification                            │      │
│  │     INSERT INTO notifications                        │      │
│  │     (id, user_id, message, type)                     │      │
│  │     VALUES (?, ?, ?, 'vacation_conflict')            │      │
│  │                                                       │      │
│  │     Message: "Your appointment on [date] has been    │      │
│  │              affected by provider time off.          │      │
│  │              Please reschedule."                     │      │
│  │                                                       │      │
│  │  4. Return response with count:                      │      │
│  │     {                                                 │      │
│  │       success: true,                                 │      │
│  │       data: { id, ... },                             │      │
│  │       affectedAppointments: 3                        │      │
│  │     }                                                 │      │
│  └──────────────────────────────────────────────────────┘      │
└─────┬────────────────────────────────────────────────────────────┘
      │
      ▼
┌─────────────────────────────────────────────────────────┐
│            UI: Success Alert                             │
│                                                          │
│  "Time off created successfully!"                        │
│  "3 appointment(s) affected."                           │
│  "Customers have been notified."                        │
└─────────────────────────────────────────────────────────┘
```

---

## Vacation Conflict Detection & Notification

### Automatic Conflict Detection Flow

```
┌──────────────────┐
│ Service Provider │
│ Creates Time Off │
└────────┬─────────┘
         │
         │ POST /api/providers/time-off
         │ { startDate, endDate, type, reason }
         ▼
┌────────────────────────────────────────────────────────────┐
│                   Backend Processing                        │
│                                                             │
│  Step 1: Insert Time Off Record                            │
│  ┌───────────────────────────────────────────────────┐    │
│  │  INSERT INTO time_off (...)                       │    │
│  └───────────────────────────────────────────────────┘    │
│                                                             │
│  Step 2: Query Affected Appointments                       │
│  ┌───────────────────────────────────────────────────┐    │
│  │  SELECT a.id, a.appointment_date,                 │    │
│  │         a.start_time, a.end_time,                 │    │
│  │         c.id as customer_id,                      │    │
│  │         c.email, c.first_name, c.last_name        │    │
│  │  FROM appointments a                               │    │
│  │  JOIN users c ON a.customer_id = c.id             │    │
│  │  WHERE a.service_provider_id = ?                  │    │
│  │    AND a.appointment_date BETWEEN ? AND ?         │    │
│  │    AND a.status NOT IN ('cancelled', 'completed') │    │
│  └───────────────────────────────────────────────────┘    │
│                                                             │
│  Step 3: Create Notifications                              │
│  ┌───────────────────────────────────────────────────┐    │
│  │  FOR EACH affected appointment:                   │    │
│  │                                                     │    │
│  │    notificationId = generateUUID()                 │    │
│  │    message = "Your appointment on "                │    │
│  │            + appointment.date                      │    │
│  │            + " has been affected by provider "     │    │
│  │            + "time off. Please reschedule."        │    │
│  │                                                     │    │
│  │    INSERT INTO notifications                       │    │
│  │    (id, user_id, message, type, is_read)           │    │
│  │    VALUES                                          │    │
│  │    (notificationId, customer_id, message,          │    │
│  │     'vacation_conflict', false)                    │    │
│  └───────────────────────────────────────────────────┘    │
│                                                             │
│  Step 4: Return Response                                   │
│  {                                                          │
│    success: true,                                          │
│    data: { timeOffId, ... },                              │
│    affectedAppointments: count                            │
│  }                                                          │
└────────┬───────────────────────────────────────────────────┘
         │
         ▼
┌────────────────────────────────────────────────────────────┐
│              Customer Notification Flow                     │
│                                                             │
│  Customer A                Customer B                       │
│     │                         │                            │
│     │ 1. Opens app            │ 1. Opens app               │
│     ▼                         ▼                            │
│  GET /api/notifications    GET /api/notifications          │
│     │                         │                            │
│     │ 2. Receives             │ 2. Receives                │
│     │    notifications        │    notifications           │
│     ▼                         ▼                            │
│  ┌──────────────────┐     ┌──────────────────┐           │
│  │  🔔 New Alert    │     │  🔔 New Alert    │           │
│  │                  │     │                  │           │
│  │  Your appointment│     │  Your appointment│           │
│  │  on Feb 3, 2024  │     │  on Feb 5, 2024  │           │
│  │  is affected by  │     │  is affected by  │           │
│  │  provider time   │     │  provider time   │           │
│  │  off. Please     │     │  off. Please     │           │
│  │  reschedule.     │     │  reschedule.     │           │
│  │                  │     │                  │           │
│  │  [Reschedule]    │     │  [Reschedule]    │           │
│  │  [Dismiss]       │     │  [Dismiss]       │           │
│  └──────────────────┘     └──────────────────┘           │
│                                                             │
│  User clicks "Reschedule" →                                │
│    - Cancel current appointment                            │
│    - Navigate to booking flow                              │
│    - Pre-fill location and provider                        │
│    - Show available dates (excluding vacation)             │
└─────────────────────────────────────────────────────────────┘
```

### Prevention of Booking During Time Off

```
┌──────────┐
│ Customer │
│  Books   │
└────┬─────┘
     │
     │ 1. POST /api/appointments
     │    { date: "2024-02-03", ... }
     ▼
┌─────────────────────────────────────────────────────────┐
│              Backend Validation                          │
│                                                          │
│  Check Time Off:                                         │
│  ┌────────────────────────────────────────────────┐    │
│  │  SELECT * FROM time_off                        │    │
│  │  WHERE service_provider_id = ?                 │    │
│  │    AND ? BETWEEN start_date AND end_date       │    │
│  └────────────────────────────────────────────────┘    │
│                                                          │
│  If time_off.length > 0:                                │
│    ╱ ╲                                                  │
│   ╱   ╲  Time off exists?                               │
│  ╱     ╲                                                 │
│ ╱_______╲                                                │
│     │ YES                                                │
│     ▼                                                    │
│  Return 400 Bad Request:                                │
│  {                                                       │
│    success: false,                                      │
│    error: "Service provider is not available",          │
│    details: "vacation"                                  │
│  }                                                       │
│                                                          │
│  Else: Continue with booking                            │
└─────┬────────────────────────────────────────────────────┘
      │
      ▼
┌─────────────────┐
│  Error Message  │
│  "Provider not  │
│  available on   │
│  this date"     │
└─────────────────┘
```

---

## Manager Appointment Management

```
┌──────────┐
│ Manager  │
└────┬─────┘
     │
     │ 1. Navigate to "Appointments"
     ▼
┌─────────────────────────────────────────────────────────┐
│            GET /api/appointments                         │
│                                                          │
│  Authorization: Check user role = 'manager'              │
│                                                          │
│  Query all appointments at managed locations:            │
│  ┌────────────────────────────────────────────────┐    │
│  │  SELECT a.*,                                   │    │
│  │         c.first_name as customer_first_name,   │    │
│  │         c.last_name as customer_last_name,     │    │
│  │         p.first_name as provider_first_name,   │    │
│  │         p.last_name as provider_last_name,     │    │
│  │         l.name as location_name                │    │
│  │  FROM appointments a                            │    │
│  │  JOIN users c ON a.customer_id = c.id          │    │
│  │  JOIN users p ON a.service_provider_id = p.id  │    │
│  │  JOIN locations l ON a.location_id = l.id      │    │
│  │  ORDER BY a.appointment_date DESC              │    │
│  └────────────────────────────────────────────────┘    │
└─────┬────────────────────────────────────────────────────┘
      │
      │ 2. Display appointments list
      ▼
┌─────────────────────────────────────────────────────────┐
│              UI: Appointments Dashboard                  │
│                                                          │
│  Filters: [All] [Pending] [Confirmed] [Completed]       │
│                                                          │
│  ┌────────────────────────────────────────────────┐    │
│  │  Appointment #1234                             │    │
│  │  Status: [Pending ▼]                           │    │
│  │  Customer: John Doe                            │    │
│  │  Provider: Dr. Smith                           │    │
│  │  Date: Feb 15, 2024 at 10:00 AM                │    │
│  │  Location: Downtown Medical                    │    │
│  │  [Update Status ▼]                             │    │
│  └────────────────────────────────────────────────┘    │
│                                                          │
│  ┌────────────────────────────────────────────────┐    │
│  │  Appointment #1235                             │    │
│  │  ...                                            │    │
│  └────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────┘
```

### Update Appointment Status

```
┌──────────┐
│ Manager  │
└────┬─────┘
     │
     │ 1. Select appointment
     │ 2. Choose new status from dropdown
     │    [Pending] [Confirmed] [Completed] [Cancelled]
     ▼
┌─────────────────────────────────────────────────────────┐
│         PUT /api/appointments/:id                        │
│                                                          │
│  {                                                       │
│    status: "confirmed"                                  │
│  }                                                       │
│                                                          │
│  Backend Logic:                                          │
│  ┌────────────────────────────────────────────────┐    │
│  │  1. Authorize manager role                     │    │
│  │                                                 │    │
│  │  2. Validate status value                      │    │
│  │     (must be valid AppointmentStatus enum)     │    │
│  │                                                 │    │
│  │  3. Update appointment:                        │    │
│  │     UPDATE appointments                        │    │
│  │     SET status = ?                             │    │
│  │     WHERE id = ?                               │    │
│  │                                                 │    │
│  │  4. Optional: Create notification for customer │    │
│  │     INSERT INTO notifications                  │    │
│  │     (id, user_id, message, type)               │    │
│  │     VALUES (?, ?, ?, 'general')                │    │
│  │                                                 │    │
│  │  5. Return success                             │    │
│  └────────────────────────────────────────────────┘    │
└─────┬────────────────────────────────────────────────────┘
      │
      ▼
┌─────────────────┐
│  Success: ✓     │
│  Status updated │
└─────────────────┘
```

### Update Provider Availability

```
┌──────────┐
│ Manager  │
└────┬─────┘
     │
     │ 1. Select provider
     │ 2. Change availability status
     │    [Available] [Unavailable] [On Break] [On Vacation]
     ▼
┌─────────────────────────────────────────────────────────┐
│           PUT /api/availability                          │
│                                                          │
│  {                                                       │
│    locationId: "uuid",                                  │
│    status: "on_vacation"                                │
│  }                                                       │
│                                                          │
│  Backend Logic:                                          │
│  ┌────────────────────────────────────────────────┐    │
│  │  Check if record exists:                       │    │
│  │  SELECT id FROM provider_availability          │    │
│  │  WHERE service_provider_id = ?                 │    │
│  │    AND location_id = ?                         │    │
│  │                                                 │    │
│  │  If exists → UPDATE                            │    │
│  │    UPDATE provider_availability                │    │
│  │    SET status = ?                              │    │
│  │    WHERE id = ?                                │    │
│  │                                                 │    │
│  │  If not exists → INSERT                        │    │
│  │    INSERT INTO provider_availability           │    │
│  │    (id, service_provider_id, location_id,      │    │
│  │     status)                                    │    │
│  │    VALUES (?, ?, ?, ?)                         │    │
│  └────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────┘
```

---

## Admin User Management

### View All Users

```
┌───────┐
│ Admin │
└───┬───┘
    │
    │ 1. Navigate to "User Management"
    ▼
┌─────────────────────────────────────────────────────────┐
│           GET /api/admin/users?role=all                  │
│                                                          │
│  Authorization: Verify admin role                        │
│                                                          │
│  Query:                                                  │
│  ┌────────────────────────────────────────────────┐    │
│  │  SELECT id, email, first_name, last_name,      │    │
│  │         phone, role, specialty,                │    │
│  │         business_owner_id, location_id         │    │
│  │  FROM users                                     │    │
│  │  ORDER BY role, last_name, first_name          │    │
│  └────────────────────────────────────────────────┘    │
└─────┬────────────────────────────────────────────────────┘
      │
      ▼
┌─────────────────────────────────────────────────────────┐
│              UI: User Management Dashboard               │
│                                                          │
│  Filters: [All] [Customers] [Providers] [Managers]      │
│  Search: [________] 🔍                                  │
│                                                          │
│  ┌────────────────────────────────────────────────┐    │
│  │  John Doe                                      │    │
│  │  customer@example.com                          │    │
│  │  Role: Customer                                │    │
│  │  Phone: 555-1234                               │    │
│  │  [Edit] [Delete]                               │    │
│  └────────────────────────────────────────────────┘    │
│                                                          │
│  ┌────────────────────────────────────────────────┐    │
│  │  Dr. Smith                                     │    │
│  │  provider@example.com                            │    │
│  │  Role: Service Provider                        │    │
│  │  Specialty: Cardiology                         │    │
│  │  Assigned to: Downtown Medical                 │    │
│  │  [Edit] [Delete] [Reassign]                    │    │
│  └────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────┘
```

### Assign Provider to Business Owner & Location

```
┌───────┐
│ Admin │
└───┬───┘
    │
    │ 1. Select provider
    │ 2. Click "Assign"
    ▼
┌─────────────────────────────────────────────────────────┐
│              UI: Assignment Form                         │
│                                                          │
│  ┌────────────────────────────────────────────────┐    │
│  │  Provider: Dr. Smith                           │    │
│  │                                                 │    │
│  │  Business Owner: [Dropdown]                     │    │
│  │    - Healthcare Group                           │    │
│  │    - Wellness Center                            │    │
│  │    - ...                                        │    │
│  │                                                 │    │
│  │  Location: [Dropdown]                           │    │
│  │    - Downtown Medical                           │    │
│  │    - Uptown Clinic                              │    │
│  │    - ...                                        │    │
│  │                                                 │    │
│  │  [Save Assignment]                              │    │
│  └────────────────────────────────────────────────┘    │
└─────┬────────────────────────────────────────────────────┘
      │
      │ 3. Click Save
      ▼
┌─────────────────────────────────────────────────────────┐
│        POST /api/admin/assign-provider                   │
│                                                          │
│  {                                                       │
│    providerId: "uuid",                                  │
│    businessOwnerId: "uuid",                             │
│    locationId: "uuid"                                   │
│  }                                                       │
│                                                          │
│  Backend Logic:                                          │
│  ┌────────────────────────────────────────────────┐    │
│  │  1. Verify provider exists and has correct role│    │
│  │     SELECT id FROM users                       │    │
│  │     WHERE id = ? AND role = 'service_provider' │    │
│  │                                                 │    │
│  │  2. Update provider assignment:                │    │
│  │     UPDATE users                               │    │
│  │     SET business_owner_id = ?,                 │    │
│  │         location_id = ?                        │    │
│  │     WHERE id = ?                               │    │
│  │                                                 │    │
│  │  3. Return success                             │    │
│  └────────────────────────────────────────────────┘    │
└─────┬────────────────────────────────────────────────────┘
      │
      ▼
┌─────────────────┐
│  Success: ✓     │
│  Provider       │
│  assigned       │
└─────────────────┘
```

---

## Search & Discovery Flow

### Search Locations

```
┌──────────┐
│   User   │
└────┬─────┘
     │
     │ 1. Enter search query "downtown"
     ▼
┌─────────────────────────────────────────────────────────┐
│        GET /api/locations?search=downtown                │
│                                                          │
│  Query with LIKE operators:                              │
│  ┌────────────────────────────────────────────────┐    │
│  │  SELECT l.*, b.name as business_owner_name     │    │
│  │  FROM locations l                               │    │
│  │  JOIN business_owners b                         │    │
│  │    ON l.business_owner_id = b.id               │    │
│  │  WHERE l.name LIKE '%downtown%'                │    │
│  │     OR l.city LIKE '%downtown%'                │    │
│  │     OR l.state LIKE '%downtown%'               │    │
│  │  ORDER BY l.name                                │    │
│  └────────────────────────────────────────────────┘    │
│                                                          │
│  Returns matching locations                              │
└─────┬────────────────────────────────────────────────────┘
      │
      ▼
┌─────────────────────────────────────────────────────────┐
│               UI: Search Results                         │
│                                                          │
│  Found 3 locations matching "downtown"                   │
│                                                          │
│  ┌────────────────────────────────────────────────┐    │
│  │  📍 Downtown Medical Center                    │    │
│  │  123 Main St, New York, NY 10001               │    │
│  │  Healthcare Group                               │    │
│  │  [View Details] [Book Appointment]             │    │
│  └────────────────────────────────────────────────┘    │
│                                                          │
│  ┌────────────────────────────────────────────────┐    │
│  │  📍 Downtown Dental Clinic                     │    │
│  │  456 Oak Ave, New York, NY 10002               │    │
│  │  Wellness Center                                │    │
│  │  [View Details] [Book Appointment]             │    │
│  └────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────┘
```

### Search Service Providers

```
┌──────────┐
│   User   │
└────┬─────┘
     │
     │ 1. Enter search: name="Smith", specialty="Cardiology"
     ▼
┌─────────────────────────────────────────────────────────┐
│  GET /api/search/providers?name=Smith&specialty=Cardio   │
│                                                          │
│  Dynamic Query Building:                                 │
│  ┌────────────────────────────────────────────────┐    │
│  │  SELECT u.id, u.first_name, u.last_name,       │    │
│  │         u.specialty, u.bio,                    │    │
│  │         l.name as location_name,               │    │
│  │         l.city, l.state,                       │    │
│  │         pa.status as availability_status       │    │
│  │  FROM users u                                   │    │
│  │  LEFT JOIN locations l                          │    │
│  │    ON u.location_id = l.id                     │    │
│  │  LEFT JOIN provider_availability pa            │    │
│  │    ON u.id = pa.service_provider_id            │    │
│  │  WHERE u.role = 'service_provider'             │    │
│  │    AND (u.first_name LIKE '%Smith%'            │    │
│  │         OR u.last_name LIKE '%Smith%')         │    │
│  │    AND u.specialty LIKE '%Cardio%'             │    │
│  │  ORDER BY u.last_name, u.first_name            │    │
│  └────────────────────────────────────────────────┘    │
└─────┬────────────────────────────────────────────────────┘
      │
      ▼
┌─────────────────────────────────────────────────────────┐
│            UI: Provider Search Results                   │
│                                                          │
│  ┌────────────────────────────────────────────────┐    │
│  │  👨‍⚕️ Dr. John Smith                            │    │
│  │  Specialty: Cardiology                         │    │
│  │  Location: Downtown Medical, NY                │    │
│  │  Status: ✅ Available                          │    │
│  │  Bio: Board-certified cardiologist with 15...  │    │
│  │  [Book Appointment] [View Profile]             │    │
│  └────────────────────────────────────────────────┘    │
│                                                          │
│  ┌────────────────────────────────────────────────┐    │
│  │  👨‍⚕️ Dr. Jane Smith                            │    │
│  │  Specialty: Cardiology                         │    │
│  │  Location: Uptown Clinic, NY                   │    │
│  │  Status: 🔴 On Vacation                        │    │
│  │  Bio: Specializes in interventional...         │    │
│  │  [View Profile]                                 │    │
│  └────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────┘
```

---

## Real-time Availability Calculation

```
┌──────────┐
│ Customer │
│  Selects │
│ Date     │
└────┬─────┘
     │
     │ GET /api/providers/available-slots
     │     ?providerId=xxx&date=2024-01-15
     ▼
┌─────────────────────────────────────────────────────────────────┐
│              Backend Availability Calculator                     │
│                                                                  │
│  Step 1: Get Day of Week                                        │
│  ┌──────────────────────────────────────────────────────┐      │
│  │  date = new Date("2024-01-15")                       │      │
│  │  dayOfWeek = date.getDay()  // 1 = Monday           │      │
│  └──────────────────────────────────────────────────────┘      │
│                                                                  │
│  Step 2: Get Working Hours                                      │
│  ┌──────────────────────────────────────────────────────┐      │
│  │  SELECT * FROM working_hours                         │      │
│  │  WHERE service_provider_id = ?                       │      │
│  │    AND day_of_week = 1                               │      │
│  │    AND is_active = true                              │      │
│  │                                                       │      │
│  │  Result: { start_time: "09:00", end_time: "17:00" }  │      │
│  └──────────────────────────────────────────────────────┘      │
│                                                                  │
│  Step 3: Check Time Off                                         │
│  ┌──────────────────────────────────────────────────────┐      │
│  │  SELECT * FROM time_off                              │      │
│  │  WHERE service_provider_id = ?                       │      │
│  │    AND '2024-01-15'                                  │      │
│  │        BETWEEN start_date AND end_date               │      │
│  │                                                       │      │
│  │  If records found → return empty array []            │      │
│  │  (Provider not available on this date)               │      │
│  └──────────────────────────────────────────────────────┘      │
│                                                                  │
│  Step 4: Get Existing Appointments                              │
│  ┌──────────────────────────────────────────────────────┐      │
│  │  SELECT * FROM appointments                          │      │
│  │  WHERE service_provider_id = ?                       │      │
│  │    AND appointment_date = '2024-01-15'               │      │
│  │    AND status != 'cancelled'                         │      │
│  │                                                       │      │
│  │  Results:                                            │      │
│  │  [                                                    │      │
│  │    { start_time: "09:00", end_time: "09:30" },       │      │
│  │    { start_time: "10:00", end_time: "10:30" },       │      │
│  │    { start_time: "14:00", end_time: "14:30" }        │      │
│  │  ]                                                    │      │
│  └──────────────────────────────────────────────────────┘      │
│                                                                  │
│  Step 5: Calculate Available Slots                              │
│  ┌──────────────────────────────────────────────────────┐      │
│  │  Algorithm:                                          │      │
│  │                                                       │      │
│  │  workingHours = { start: "09:00", end: "17:00" }     │      │
│  │  slotDuration = 30 minutes                           │      │
│  │  availableSlots = []                                 │      │
│  │                                                       │      │
│  │  currentTime = "09:00"                               │      │
│  │  while (currentTime + 30min <= "17:00"):            │      │
│  │                                                       │      │
│  │    slotStart = currentTime                           │      │
│  │    slotEnd = currentTime + 30min                     │      │
│  │                                                       │      │
│  │    // Check if slot conflicts with appointments      │      │
│  │    hasConflict = false                               │      │
│  │    for each existingAppointment:                     │      │
│  │      if (doTimeSlotsOverlap(                         │      │
│  │            slotStart, slotEnd,                       │      │
│  │            appointment.start, appointment.end)):     │      │
│  │        hasConflict = true                            │      │
│  │        break                                         │      │
│  │                                                       │      │
│  │    if (!hasConflict):                                │      │
│  │      availableSlots.push(slotStart)                  │      │
│  │                                                       │      │
│  │    currentTime = currentTime + 30min                 │      │
│  │                                                       │      │
│  │  return availableSlots                               │      │
│  │                                                       │      │
│  │  Example Result:                                     │      │
│  │  ["09:30", "10:30", "11:00", "11:30",               │      │
│  │   "12:00", "12:30", "13:00", "13:30",               │      │
│  │   "14:30", "15:00", "15:30", "16:00", "16:30"]      │      │
│  │                                                       │      │
│  │  (Excluded: 09:00, 10:00, 14:00 - already booked)   │      │
│  └──────────────────────────────────────────────────────┘      │
│                                                                  │
│  Step 6: Return Response                                        │
│  {                                                               │
│    success: true,                                              │
│    data: ["09:30", "10:30", "11:00", ...]                     │
│  }                                                               │
└─────┬────────────────────────────────────────────────────────────┘
      │
      ▼
┌─────────────────────────────────────────────────────────┐
│              UI: Display Available Slots                 │
│                                                          │
│  Select Time:                                            │
│  ┌─────┬─────┬─────┬─────┬─────┬─────┐                │
│  │09:30│10:30│11:00│11:30│12:00│12:30│                │
│  └─────┴─────┴─────┴─────┴─────┴─────┘                │
│  ┌─────┬─────┬─────┬─────┬─────┬─────┐                │
│  │13:00│13:30│14:30│15:00│15:30│16:00│                │
│  └─────┴─────┴─────┴─────┴─────┴─────┘                │
│  ┌─────┐                                                │
│  │16:30│                                                │
│  └─────┘                                                │
└─────────────────────────────────────────────────────────┘
```

---

## Database Architecture

### Entity Relationship Diagram

```
┌─────────────────────────────┐
│      business_owners         │
│─────────────────────────────│
│ • id (PK)                    │
│ • name                       │
│ • type (doctor, stylist)     │
│ • description                │
│ • created_at, updated_at     │
└──────────┬──────────────────┘
           │
           │ 1:N
           │
┌──────────▼──────────────────┐       ┌─────────────────────────────┐
│        locations             │       │          users               │
│──────────────────────────────│       │─────────────────────────────│
│ • id (PK)                    │   N:1 │ • id (PK)                    │
│ • name                       │◄──────┤ • email (unique)             │
│ • address, city, state       │       │ • password (hashed)          │
│ • zip_code, phone            │       │ • first_name, last_name      │
│ • business_owner_id (FK) ────┘       │ • phone                      │
│ • created_at, updated_at     │       │ • role (enum)                │
└──────────┬──────────────────┘       │ • specialty, bio             │
           │                           │ • business_owner_id (FK)     │
           │                           │ • location_id (FK)           │
           │                           │ • created_at, updated_at     │
           │                           └──────────┬──────────────────┘
           │                                      │
           │ 1:N                                  │ 1:N
           │                                      │
           │                           ┌──────────▼──────────────────┐
           │                           │    working_hours             │
           │                           │──────────────────────────────│
           │                           │ • id (PK)                    │
           │                           │ • service_provider_id (FK)   │
           │                           │ • day_of_week (0-6)          │
           │                           │ • start_time, end_time       │
           │                           │ • is_active                  │
           │                           │ • created_at, updated_at     │
           │                           └──────────────────────────────┘
           │
           │                           ┌─────────────────────────────┐
           │                           │       time_off               │
           │                           │─────────────────────────────│
           │                           │ • id (PK)                    │
           │                           │ • service_provider_id (FK)   │
           │                           │ • start_date, end_date       │
           │                           │ • reason                     │
           │                           │ • type (vacation, break)     │
           │                           │ • created_at, updated_at     │
           │                           └─────────────────────────────┘
           │
           │                           ┌─────────────────────────────┐
           │                           │  provider_availability       │
           │                           │─────────────────────────────│
           │                           │ • id (PK)                    │
           │                           │ • service_provider_id (FK)   │
           │                           │ • location_id (FK)           │
           │                           │ • status (enum)              │
           │                           │ • updated_at                 │
           │                           └─────────────────────────────┘
           │
           │                           ┌─────────────────────────────┐
           └───────────────────────────►      appointments            │
                                       │─────────────────────────────│
                                       │ • id (PK)                    │
                                       │ • customer_id (FK) ──────────┼─► users
                                       │ • service_provider_id (FK) ──┼─► users
                                       │ • location_id (FK) ──────────┘
                                       │ • appointment_date           │
                                       │ • start_time, end_time       │
                                       │ • status (enum)              │
                                       │ • notes                      │
                                       │ • created_at, updated_at     │
                                       └─────────────────────────────┘

┌─────────────────────────────┐
│      notifications           │
│─────────────────────────────│
│ • id (PK)                    │
│ • user_id (FK) ──────────────┼─► users
│ • message                    │
│ • type (enum)                │
│ • is_read                    │
│ • created_at                 │
└─────────────────────────────┘
```

### Database Indexes

```
Indexed Columns for Performance:

users:
  - PRIMARY KEY (id)
  - UNIQUE INDEX (email)
  - INDEX (role)

locations:
  - PRIMARY KEY (id)
  - INDEX (business_owner_id)
  - INDEX (city)
  - FULLTEXT INDEX (name)

appointments:
  - PRIMARY KEY (id)
  - INDEX (customer_id)
  - INDEX (service_provider_id)
  - INDEX (location_id)
  - INDEX (appointment_date)
  - INDEX (status)

working_hours:
  - PRIMARY KEY (id)
  - INDEX (service_provider_id, day_of_week)

time_off:
  - PRIMARY KEY (id)
  - INDEX (service_provider_id, start_date, end_date)

provider_availability:
  - PRIMARY KEY (id)
  - UNIQUE INDEX (service_provider_id, location_id)
  - INDEX (status)

notifications:
  - PRIMARY KEY (id)
  - INDEX (user_id, is_read)
  - INDEX (created_at)
```

---

## API Request Flow

### Complete Request/Response Lifecycle

```
┌─────────────┐
│   Client    │
│ (Web/Mobile)│
└──────┬──────┘
       │
       │ 1. HTTP Request
       │    POST /api/appointments
       │    Headers:
       │      Authorization: Bearer eyJhbG...
       │      Content-Type: application/json
       │    Body: { serviceProviderId, ... }
       ▼
┌──────────────────────────────────────────────────────────┐
│                    Express Server                         │
│                                                           │
│  ┌─────────────────────────────────────────────────┐    │
│  │  Middleware Pipeline (Sequential)                │    │
│  │                                                   │    │
│  │  1. Helmet                                       │    │
│  │     └─ Add security headers                      │    │
│  │                                                   │    │
│  │  2. CORS                                         │    │
│  │     └─ Check origin allowed                      │    │
│  │                                                   │    │
│  │  3. Rate Limiter                                 │    │
│  │     ├─ Check request count for IP                │    │
│  │     └─ 100 requests per 15 minutes               │    │
│  │                                                   │    │
│  │  4. Body Parser                                  │    │
│  │     └─ Parse JSON body                           │    │
│  │                                                   │    │
│  │  5. Authentication Middleware                    │    │
│  │     ├─ Extract token from header                 │    │
│  │     ├─ Verify JWT signature                      │    │
│  │     ├─ Check expiration                          │    │
│  │     └─ Attach user to req.user                   │    │
│  │                                                   │    │
│  │  6. Authorization Middleware                     │    │
│  │     ├─ Check req.user.role                       │    │
│  │     └─ Verify required role (customer)           │    │
│  │                                                   │    │
│  │  7. Validation Middleware                        │    │
│  │     ├─ Parse req.body with Zod schema            │    │
│  │     └─ Return 400 if validation fails            │    │
│  │                                                   │    │
│  │  8. Route Handler                                │    │
│  │     └─ createAppointment controller              │    │
│  └─────────────────────────────────────────────────┘    │
│                                                           │
│  ┌─────────────────────────────────────────────────┐    │
│  │  Controller: createAppointment()                 │    │
│  │                                                   │    │
│  │  1. Extract data from validated req.body         │    │
│  │                                                   │    │
│  │  2. Database Operations:                         │    │
│  │     ┌──────────────────────────────────────┐    │    │
│  │     │  SELECT - Check provider exists      │    │    │
│  │     └──────────────────────────────────────┘    │    │
│  │     ┌──────────────────────────────────────┐    │    │
│  │     │  SELECT - Check time off conflicts   │    │    │
│  │     └──────────────────────────────────────┘    │    │
│  │     ┌──────────────────────────────────────┐    │    │
│  │     │  SELECT - Get existing appointments  │    │    │
│  │     └──────────────────────────────────────┘    │    │
│  │                                                   │    │
│  │  3. Business Logic:                              │    │
│  │     - Check AppointmentBusinessLogic             │    │
│  │     - Verify no conflicts                        │    │
│  │                                                   │    │
│  │  4. If all checks pass:                          │    │
│  │     ┌──────────────────────────────────────┐    │    │
│  │     │  INSERT INTO appointments            │    │    │
│  │     └──────────────────────────────────────┘    │    │
│  │                                                   │    │
│  │  5. Format response:                             │    │
│  │     {                                             │    │
│  │       success: true,                             │    │
│  │       data: { id, ... },                         │    │
│  │       statusCode: 201                            │    │
│  │     }                                             │    │
│  └─────────────────────────────────────────────────┘    │
│                                                           │
│  ┌─────────────────────────────────────────────────┐    │
│  │  Error Handling Middleware                       │    │
│  │  (Only if error occurs)                          │    │
│  │                                                   │    │
│  │  - Catch any errors                              │    │
│  │  - Log error details                             │    │
│  │  - Format error response                         │    │
│  │  - Return appropriate status code                │    │
│  └─────────────────────────────────────────────────┘    │
└───────────────────────┬───────────────────────────────────┘
                        │
                        │ 2. HTTP Response
                        │    Status: 201 Created
                        │    Headers:
                        │      Content-Type: application/json
                        │    Body:
                        │    {
                        │      "success": true,
                        │      "data": {
                        │        "id": "uuid",
                        │        "appointmentDate": "2024-01-15",
                        │        ...
                        │      }
                        │    }
                        ▼
┌─────────────┐
│   Client    │
│  Receives   │
│  Response   │
└─────────────┘
```

---

## Summary

This architecture provides:

1. **Scalability** - Modular design allows horizontal scaling
2. **Security** - Multiple layers of protection (auth, validation, sanitization)
3. **Performance** - Database indexing, connection pooling, efficient queries
4. **Maintainability** - Clear separation of concerns, shared business logic
5. **User Experience** - Real-time availability, conflict prevention, notifications
6. **Cross-Platform** - Shared logic between web and mobile
7. **Data Integrity** - Foreign keys, transactions, cascade deletes
8. **Business Logic** - Centralized validation and conflict detection

All workflows are designed to be robust, secure, and user-friendly while maintaining clean code architecture and best practices.

