# Architecture Quick Reference

Quick visual reference for the Appointment Booking System architecture.

## 🏗️ High-Level System Overview

```
┌─────────────────────────────────────────┐
│         PRESENTATION LAYER              │
│  ┌───────────────┐  ┌────────────────┐ │
│  │  Web Browser  │  │  Mobile App    │ │
│  │  (React)      │  │  (React Native)│ │
│  └───────┬───────┘  └────────┬───────┘ │
└──────────┼──────────────────┼──────────┘
           │                   │
           │   REST API        │
           └─────────┬─────────┘
                     │
┌────────────────────┼────────────────────┐
│      APPLICATION LAYER                  │
│  ┌─────────────────┴────────────────┐  │
│  │    Express.js Backend            │  │
│  │  - Auth & Authorization          │  │
│  │  - Business Logic                │  │
│  │  - Validation                    │  │
│  │  - API Endpoints                 │  │
│  └─────────────────┬────────────────┘  │
└────────────────────┼────────────────────┘
                     │
┌────────────────────┼────────────────────┐
│       DATA LAYER                        │
│  ┌─────────────────┴────────────────┐  │
│  │      MySQL Database              │  │
│  │  - User Data                     │  │
│  │  - Appointments                  │  │
│  │  - Schedules                     │  │
│  │  - Notifications                 │  │
│  └──────────────────────────────────┘  │
└─────────────────────────────────────────┘
```

## 🔄 Key Workflows

### 1. Book Appointment (2 minutes)
```
Customer → Select Location → Choose Provider → Pick Date → 
Select Time → Confirm → ✅ Booked!
```

### 2. Set Time Off (1 minute)
```
Provider → Add Time Off → Set Dates → Save → 
📧 Notify Affected Customers
```

### 3. Conflict Prevention (Automatic)
```
Check Time Off → Check Working Hours → Check Existing Appointments → 
Calculate Available Slots → ✅ No Conflicts
```

## 📊 Database Tables

```
8 Core Tables:
├── users                  (Authentication, profiles)
├── business_owners        (Business entities)
├── locations             (Physical locations)
├── appointments          (Booking records)
├── working_hours         (Weekly schedules)
├── time_off              (Vacations, breaks)
├── provider_availability (Real-time status)
└── notifications         (Alerts, reminders)
```

## 🔐 Security Layers

```
Request Flow:
1. Rate Limiter     → Prevent abuse (100 req/15min)
2. CORS            → Verify origin
3. Authentication  → JWT token verification
4. Authorization   → Role-based access
5. Validation      → Zod schema checking
6. Sanitization    → SQL injection prevention
```

## 🎯 User Roles & Permissions

```
┌────────────┬────────────┬─────────────┬────────────┐
│  Customer  │  Provider  │   Manager   │   Admin    │
├────────────┼────────────┼─────────────┼────────────┤
│ • Book     │ • View own │ • View all  │ • All      │
│ • Cancel   │   appts    │   appts     │   access   │
│ • View own │ • Set      │ • Update    │ • Manage   │
│   appts    │   schedule │   statuses  │   users    │
│ • Search   │ • Time off │ • Provider  │ • Assign   │
│            │            │   status    │   roles    │
└────────────┴────────────┴─────────────┴────────────┘
```

## 📱 API Endpoints Summary

```
Auth:
├── POST   /api/auth/register
├── POST   /api/auth/login
└── GET    /api/auth/profile

Appointments:
├── POST   /api/appointments
├── GET    /api/appointments
├── GET    /api/appointments/:id
├── PUT    /api/appointments/:id
└── DELETE /api/appointments/:id

Providers:
├── GET    /api/providers/working-hours
├── POST   /api/providers/working-hours
├── POST   /api/providers/time-off
├── GET    /api/providers/available-slots
└── DELETE /api/providers/time-off/:id

Locations:
├── GET    /api/locations
├── GET    /api/locations/:id
├── POST   /api/locations
└── GET    /api/locations/:id/providers

Admin:
├── GET    /api/admin/users
├── POST   /api/admin/assign-manager
├── POST   /api/admin/assign-provider
└── DELETE /api/admin/users/:id

Misc:
├── GET    /api/notifications
├── PUT    /api/notifications/:id/read
└── GET    /api/search/providers
```

## 🚀 Performance Features

```
Database:
✅ Connection pooling (10 connections)
✅ Indexed columns (email, dates, status)
✅ Foreign key constraints
✅ Parameterized queries (SQL injection safe)

Backend:
✅ JWT stateless authentication
✅ Rate limiting
✅ Efficient query joins
✅ Business logic caching ready

Frontend:
✅ Code splitting ready
✅ Optimized bundles (Vite)
✅ Lazy loading components
✅ CSS purging (Tailwind)
```

## 🔔 Notification System

```
Trigger Events:
├── Provider sets time off
│   └→ Find affected appointments
│       └→ Create notifications for customers
│           └→ "Please reschedule your appointment"
│
├── Appointment status changed
│   └→ Notify customer
│       └→ "Your appointment is confirmed"
│
└── Appointment reminder (infrastructure ready)
    └→ Notify customer 24h before
        └→ "Reminder: Appointment tomorrow"
```

## 🔒 Data Security

```
Passwords:
✅ bcrypt hashing (10 rounds)
✅ Never stored in plain text
✅ Min 8 characters enforced

Tokens:
✅ JWT with expiration (7 days)
✅ Signed with secret key
✅ Verified on every request

API:
✅ HTTPS required (production)
✅ CORS configured
✅ Security headers (Helmet)
✅ Input validation (Zod)
```

## 📈 Scalability Path

```
Current:
Single server + MySQL

Easy Scale:
├── Add read replicas (MySQL)
├── Add Redis caching
├── Use load balancer
└── Deploy multiple instances

Advanced Scale:
├── Microservices architecture
├── Message queue (RabbitMQ)
├── Kubernetes deployment
└── CDN for static assets
```

## 🛠️ Tech Stack Summary

```
Frontend:
├── React 18              (UI library)
├── TypeScript            (Type safety)
├── Vite                  (Build tool)
├── Tailwind CSS          (Styling)
├── React Router          (Navigation)
├── Zustand               (State management)
└── Axios                 (HTTP client)

Mobile:
├── React Native          (Cross-platform)
├── Expo 54               (Development platform)
├── TypeScript            (Type safety)
├── React Navigation      (Navigation)
└── Secure Store          (Token storage)

Backend:
├── Node.js 18+           (Runtime)
├── Express.js            (Web framework)
├── TypeScript            (Type safety)
├── MySQL 8               (Database)
├── JWT                   (Authentication)
├── bcrypt                (Password hashing)
└── Zod                   (Validation)

Shared:
├── TypeScript types
├── Zod schemas
├── Business logic
└── Utility functions
```

## 📝 File Structure

```
appointment-booking-system/
├── packages/shared/          (Shared code)
├── apps/
│   ├── backend/             (API server)
│   ├── web/                 (React app)
│   └── mobile/              (React Native)
├── README.md
├── ARCHITECTURE.md          (This file + detailed version)
├── API_DOCS.md
├── DEPLOYMENT.md
└── [Other docs...]
```

---

For detailed workflow diagrams and complete architecture documentation, see **ARCHITECTURE.md**.

