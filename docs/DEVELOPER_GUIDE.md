# 🛠️ Developer Guide

Technical documentation for developers working on the appointment booking system.

---

## 📋 Table of Contents

- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Setup & Installation](#setup--installation)
- [Development](#development)
- [API Reference](#api-reference)
- [Database Schema](#database-schema)
- [Testing](#testing)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)

---

## 🏗️ Architecture

### System Overview

```
┌─────────────────┐         ┌─────────────────┐
│   React Web     │────────▶│   Express API   │
│   (Port 5173)   │         │   (Port 3000)   │
└─────────────────┘         └────────┬────────┘
                                     │
┌─────────────────┐                 │
│  React Native   │─────────────────┤
│   Mobile App    │                 │
└─────────────────┘                 ▼
                            ┌────────────────┐
┌─────────────────┐         │  MySQL 8.0     │
│  Shared Package │────────▶│  Database      │
│  (Business Logic)│         └────────────────┘
└─────────────────┘
```

### Technology Stack

**Frontend:**
- React 18 + TypeScript + Vite
- Tailwind CSS
- Zustand (state management)
- React Hook Form + Zod
- Axios

**Backend:**
- Node.js + Express + TypeScript
- MySQL2 (database driver)
- JWT authentication
- Bcrypt (password hashing)
- Helmet, CORS, Rate Limiting

**Mobile:**
- React Native + Expo
- TypeScript
- Same business logic as web

**Shared:**
- TypeScript interfaces
- Zod validation schemas
- Business logic functions

### Monorepo Structure

```
appointment-booking-system/
├── packages/
│   └── shared/           # Shared business logic
│       ├── src/
│       │   ├── types.ts        # TypeScript interfaces
│       │   ├── validation.ts   # Zod schemas
│       │   ├── business-logic.ts
│       │   └── index.ts
│       └── package.json
├── apps/
│   ├── backend/          # Express API server
│   ├── web/              # React web app
│   └── mobile/           # React Native app
└── package.json          # Root workspace config
```

---

## 📁 Project Structure

### Backend (`apps/backend/`)

```
src/
├── controllers/          # Request handlers
│   ├── auth.controller.ts
│   ├── appointment.controller.ts
│   ├── provider.controller.ts
│   ├── admin.controller.ts
│   └── notification.controller.ts
├── middleware/           # Express middleware
│   ├── auth.ts          # JWT authentication
│   ├── validate.ts      # Request validation
│   └── error.ts         # Error handling
├── routes/              # API routes
│   ├── auth.routes.ts
│   ├── appointment.routes.ts
│   └── ...
├── database/            # Database layer
│   ├── connection.ts    # MySQL connection pool
│   ├── schema.sql       # Database schema
│   ├── migrate.ts       # Migration script
│   └── seed.ts          # Seed data
├── services/            # Business services
│   └── scheduler.ts     # Background task scheduler
└── index.ts             # App entry point
```

### Frontend (`apps/web/`)

```
src/
├── components/          # Reusable UI components
│   ├── Navbar.tsx
│   ├── ProtectedRoute.tsx
│   ├── NotificationBell.tsx
│   └── RescheduleModal.tsx
├── pages/               # Page components
│   ├── LoginPage.tsx
│   ├── HomePage.tsx
│   ├── AppointmentsPage.tsx
│   ├── BookAppointmentPage.tsx
│   ├── SchedulePage.tsx
│   ├── AddProviderPage.tsx
│   └── UsersPage.tsx
├── store/               # State management
│   └── authStore.ts     # Zustand auth store
├── lib/                 # Utilities
│   └── api.ts           # Axios instance
├── index.css            # Tailwind CSS
└── main.tsx             # App entry point
```

---

## 🚀 Setup & Installation

### Prerequisites

```bash
# Check versions
node -v    # Should be 18+
npm -v     # Should be 9+
mysql --version  # Should be 8.0+
```

### Step-by-Step Setup

```bash
# 1. Clone repository
git clone <repository-url>
cd appointment-booking-system

# 2. Install dependencies
npm install

# 3. Setup MySQL database
mysql -u root -p
CREATE DATABASE appointment_booking;
CREATE USER 'appointment_user'@'localhost' IDENTIFIED BY 'strong_password';
GRANT ALL PRIVILEGES ON appointment_booking.* TO 'appointment_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;

# 4. Configure environment
cd apps/backend
cp .env.example .env

# Edit .env file with your settings:
# DB_USER=appointment_user
# DB_PASSWORD=strong_password
# DB_DATABASE=appointment_booking
# JWT_SECRET=your_random_32_char_string

# 5. Run database migrations
cd ../..  # Back to root
npm run db:migrate --workspace=@appointment/backend

# 6. Add migration for user status
npm run db:migrate:user-status --workspace=@appointment/backend

# 7. Seed test data
npm run db:seed --workspace=@appointment/backend

# 8. Build shared package
npm run build --workspace=@appointment/shared

# 9. Start development servers
npm run backend  # Terminal 1
npm run web      # Terminal 2
```

---

## 💻 Development

### NPM Scripts

**Root level:**
```bash
npm run backend     # Start backend dev server
npm run web         # Start web dev server
npm run mobile      # Start mobile app (Expo)
```

**Backend workspace:**
```bash
npm run dev --workspace=@appointment/backend
npm run build --workspace=@appointment/backend
npm run db:migrate --workspace=@appointment/backend
npm run db:seed --workspace=@appointment/backend
```

**Web workspace:**
```bash
npm run dev --workspace=@appointment/web
npm run build --workspace=@appointment/web
npm run preview --workspace=@appointment/web
```

### Development Workflow

1. **Make changes** in your preferred editor
2. **Hot reload** automatically applies changes
3. **Check console** for errors
4. **Test** in browser/Postman
5. **Commit** when feature is complete

### Adding New Features

#### Backend Endpoint

1. **Define route** in `src/routes/*.routes.ts`
2. **Create controller** in `src/controllers/*.controller.ts`
3. **Add validation** using Zod schemas
4. **Update API docs** in this file

#### Frontend Page

1. **Create page** in `src/pages/*.tsx`
2. **Add route** in `src/main.tsx`
3. **Add navigation** in `Navbar.tsx`
4. **Create components** if needed

#### Shared Logic

1. **Add types** to `packages/shared/src/types.ts`
2. **Add validation** to `packages/shared/src/validation.ts`
3. **Rebuild shared** package: `npm run build --workspace=@appointment/shared`
4. **Import** in frontend/backend

---

## 📡 API Reference

### Base URL

```
http://localhost:3000/api
```

### Authentication

Most endpoints require JWT token:

```
Authorization: Bearer <token>
```

Get token from `/api/auth/login` or `/api/auth/register`

### Endpoints

#### Authentication

**POST /api/auth/register**
```json
Request:
{
  "email": "user@example.com",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+1234567890",
  "role": "customer"
}

Response:
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": { "id": "...", "email": "...", "role": "customer" }
  }
}
```

**POST /api/auth/login**
```json
Request:
{
  "email": "user@example.com",
  "password": "password123"
}

Response:
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": { "id": "...", "email": "...", "role": "customer" }
  }
}
```

**GET /api/auth/profile**
```
Headers: Authorization: Bearer <token>

Response:
{
  "success": true,
  "data": {
    "id": "...",
    "email": "...",
    "firstName": "...",
    "lastName": "...",
    "role": "customer"
  }
}
```

#### Appointments

**GET /api/appointments**
```
Headers: Authorization: Bearer <token>

Response:
{
  "success": true,
  "data": [
    {
      "id": "...",
      "appointment_date": "2026-01-15",
      "start_time": "10:00",
      "end_time": "10:30",
      "status": "pending",
      "provider_first_name": "Jane",
      "provider_last_name": "Doe"
    }
  ]
}
```

**POST /api/appointments**
```json
Headers: Authorization: Bearer <token>
Roles: customer

Request:
{
  "serviceProviderId": "...",
  "locationId": "...",
  "appointmentDate": "2026-01-15",
  "startTime": "10:00",
  "notes": "First visit"
}

Response:
{
  "success": true,
  "data": {
    "id": "...",
    "status": "pending"
  }
}
```

**PUT /api/appointments/:id/approve**
```
Headers: Authorization: Bearer <token>
Roles: service_provider, manager, admin

Response:
{
  "success": true,
  "message": "Appointment approved successfully"
}
```

**PUT /api/appointments/:id/reject**
```json
Headers: Authorization: Bearer <token>
Roles: service_provider, manager, admin

Request:
{
  "reason": "Not available at that time"
}

Response:
{
  "success": true,
  "message": "Appointment rejected"
}
```

**PUT /api/appointments/:id/reschedule**
```json
Headers: Authorization: Bearer <token>
Roles: customer, manager, admin

Request:
{
  "appointmentDate": "2026-01-16",
  "startTime": "14:00",
  "endTime": "14:30",
  "reason": "Schedule conflict"
}

Response:
{
  "success": true,
  "data": {
    "oldAppointmentId": "...",
    "newAppointmentId": "..."
  }
}
```

**GET /api/appointments/available-slots**
```
Headers: Authorization: Bearer <token>
Query: ?providerId=xxx&date=2026-01-15

Response:
{
  "success": true,
  "data": {
    "available": true,
    "workingHours": {
      "startTime": "09:00",
      "endTime": "17:00"
    },
    "bookedSlots": [
      { "startTime": "10:00", "endTime": "10:30" }
    ]
  }
}
```

#### Providers

**GET /api/providers**
```
Response:
{
  "success": true,
  "data": [
    {
      "id": "...",
      "first_name": "Jane",
      "last_name": "Doe",
      "specialty": "Hair Stylist"
    }
  ]
}
```

**POST /api/providers/working-hours**
```json
Headers: Authorization: Bearer <token>
Roles: service_provider

Request:
{
  "dayOfWeek": 1,           // 0=Sunday, 6=Saturday
  "specificDate": null,     // Or "2026-01-15"
  "startTime": "09:00",
  "endTime": "17:00",
  "is_active": true
}

Response:
{
  "success": true,
  "data": { "id": "..." }
}
```

**POST /api/providers/time-off**
```json
Headers: Authorization: Bearer <token>
Roles: service_provider

Request:
{
  "startDate": "2026-02-01",
  "endDate": "2026-02-07",
  "type": "vacation",
  "reason": "Family vacation"
}

Response:
{
  "success": true,
  "data": { "id": "..." }
}
```

#### Notifications

**GET /api/notifications**
```
Headers: Authorization: Bearer <token>
Query: ?unreadOnly=true (optional)

Response:
{
  "success": true,
  "data": [
    {
      "id": "...",
      "title": "Appointment Confirmed",
      "message": "Your appointment has been confirmed",
      "type": "appointment_confirmed",
      "is_read": false,
      "created_at": "2026-01-15T10:00:00Z"
    }
  ]
}
```

**PUT /api/notifications/:id/read**
```
Headers: Authorization: Bearer <token>

Response:
{
  "success": true,
  "message": "Notification marked as read"
}
```

#### Admin/Manager

**GET /api/admin/users**
```
Headers: Authorization: Bearer <token>
Roles: manager, admin

Response:
{
  "success": true,
  "data": [
    {
      "id": "...",
      "email": "...",
      "role": "customer",
      "is_active": true,
      "created_at": "..."
    }
  ]
}
```

**PUT /api/admin/users/:id/status**
```json
Headers: Authorization: Bearer <token>
Roles: manager, admin

Request:
{
  "is_active": false
}

Response:
{
  "success": true,
  "message": "User deactivated successfully"
}
```

**PUT /api/admin/users/:id/role**
```json
Headers: Authorization: Bearer <token>
Roles: admin

Request:
{
  "role": "service_provider"
}

Response:
{
  "success": true,
  "message": "User role changed successfully"
}
```

**POST /api/admin/service-providers**
```json
Headers: Authorization: Bearer <token>
Roles: manager, admin

Request:
{
  "email": "newprovider@example.com",
  "firstName": "John",
  "lastName": "Smith",
  "phone": "+1234567890",
  "specialty": "Massage Therapist",
  "bio": "15 years experience..."
}

Response:
{
  "success": true,
  "data": {
    "id": "...",
    "email": "newprovider@example.com",
    "temporaryPassword": "X7$mNq2p@Kw9"
  }
}
```

### Error Responses

All endpoints return errors in this format:

```json
{
  "success": false,
  "error": "Error message here"
}
```

Common HTTP status codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request (validation error)
- `401` - Unauthorized (missing/invalid token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `500` - Server Error

---

## 🗄️ Database Schema

### Main Tables

**users**
```sql
- id (CHAR(36) PRIMARY KEY)
- email (VARCHAR(255) UNIQUE)
- password (VARCHAR(255))  -- Bcrypt hashed
- first_name (VARCHAR(100))
- last_name (VARCHAR(100))
- phone (VARCHAR(20))
- role (ENUM: customer, service_provider, manager, admin)
- specialty (VARCHAR(100))
- bio (TEXT)
- business_owner_id (CHAR(36))
- location_id (CHAR(36))
- is_active (BOOLEAN DEFAULT TRUE)
- created_at, updated_at (TIMESTAMP)
```

**appointments**
```sql
- id (CHAR(36) PRIMARY KEY)
- customer_id (CHAR(36) FK → users)
- service_provider_id (CHAR(36) FK → users)
- location_id (CHAR(36) FK → locations)
- appointment_date (DATE)
- start_time (TIME)
- end_time (TIME)
- status (ENUM: pending, confirmed, cancelled, completed, rescheduled)
- notes (TEXT)
- created_at, updated_at (TIMESTAMP)
```

**working_hours**
```sql
- id (CHAR(36) PRIMARY KEY)
- service_provider_id (CHAR(36) FK → users)
- day_of_week (TINYINT 0-6, nullable)  -- 0=Sunday
- specific_date (DATE, nullable)
- start_time (TIME)
- end_time (TIME)
- is_active (BOOLEAN)
- CHECK: day_of_week OR specific_date must be set
- CHECK: end_time > start_time
```

**time_off**
```sql
- id (CHAR(36) PRIMARY KEY)
- service_provider_id (CHAR(36) FK → users)
- start_date (DATE)
- end_date (DATE)
- type (ENUM: vacation, break, holiday)
- reason (VARCHAR(255))
- CHECK: end_date >= start_date
```

**notifications**
```sql
- id (CHAR(36) PRIMARY KEY)
- user_id (CHAR(36) FK → users)
- appointment_id (CHAR(36) FK → appointments)
- title (VARCHAR(255))
- message (TEXT)
- type (ENUM: appointment_reminder, approval_required, etc.)
- is_read (BOOLEAN DEFAULT FALSE)
- created_at (TIMESTAMP)
```

**locations**
```sql
- id (CHAR(36) PRIMARY KEY)
- name (VARCHAR(255))
- address (VARCHAR(255))
- city (VARCHAR(100))
- state (VARCHAR(100))
- zip (VARCHAR(20))
- phone (VARCHAR(20))
```

**business_owners**
```sql
- id (CHAR(36) PRIMARY KEY)
- name (VARCHAR(255))
- type (ENUM: individual_services, facility_booking, other)
- description (TEXT)
```

### Key Relationships

```
users (customer) ──┐
                   ├──> appointments
users (provider) ──┘

users (provider) ──> working_hours
users (provider) ──> time_off
users ──> notifications
business_owners ──> users (provider/manager)
locations ──> users (provider)
locations ──> appointments
```

---

## 🧪 Testing

### Manual Testing

Use test accounts (see README.md) to test all workflows:

1. **Book appointment** as customer
2. **Approve** as provider
3. **Reschedule** as customer or manager
4. **Set working hours** as provider
5. **Add provider** as manager
6. **Manage users** as admin

### API Testing with curl

```bash
# Login
TOKEN=$(curl -s -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"customer@example.com","password":"customer123"}' \
  | jq -r '.data.token')

# Get appointments
curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:3000/api/appointments

# Create appointment
curl -X POST http://localhost:3000/api/appointments \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "serviceProviderId":"...",
    "locationId":"...",
    "appointmentDate":"2026-01-15",
    "startTime":"10:00"
  }'
```

### Database Testing

```bash
# Check data
mysql -u root -ppassword123 appointment_booking

# Useful queries
SELECT * FROM appointments WHERE status = 'pending';
SELECT * FROM working_hours WHERE day_of_week = 3;
SELECT * FROM notifications WHERE is_read = FALSE;
```

---

## 🚀 Deployment

### Production Checklist

- [ ] Set `NODE_ENV=production`
- [ ] Use strong `JWT_SECRET` (32+ random characters)
- [ ] Configure production database credentials
- [ ] Enable SSL/HTTPS
- [ ] Set CORS to specific domains (not `*`)
- [ ] Configure rate limiting appropriately
- [ ] Set up database backups
- [ ] Configure logging (Winston, Morgan)
- [ ] Set up monitoring (PM2, New Relic, etc.)
- [ ] Test all critical workflows

### Build for Production

```bash
# Build all packages
npm run build

# Backend dist folder: apps/backend/dist
# Web dist folder: apps/web/dist
```

### Environment Variables

See [CONFIGURATION.md](./CONFIGURATION.md)

### Deployment Options

**Backend:**
- VPS (DigitalOcean, Linode)
- PaaS (Heroku, Railway)
- Containerized (Docker + Kubernetes)

**Frontend:**
- Vercel
- Netlify
- Static hosting (S3 + CloudFront)

**Database:**
- Managed MySQL (AWS RDS, Google Cloud SQL)
- Self-hosted MySQL 8.0+

---

## 🐛 Troubleshooting

### Common Development Issues

**Issue: `MODULE_NOT_FOUND` errors**
```bash
# Solution: Rebuild shared package
npm run build --workspace=@appointment/shared
```

**Issue: MySQL connection refused**
```bash
# Solution: Start MySQL
brew services start mysql  # macOS
sudo systemctl start mysql # Linux
```

**Issue: Port already in use**
```bash
# Solution: Kill process
lsof -ti:3000 | xargs kill -9  # Backend
lsof -ti:5173 | xargs kill -9  # Frontend
```

**Issue: Blank page in browser**
```bash
# Solutions:
1. Hard refresh (Cmd+Shift+R)
2. Check browser console
3. Verify backend is running
4. Check for build errors
```

**Issue: Timezone/day-of-week problems**
- This was fixed - dates now parse in local timezone
- Working hours match correct day of week
- See TIMEZONE_FIX.md for details

### Debug Mode

Enable logging:

```typescript
// Backend
console.log('[DEBUG] Variable:', variable);

// Frontend
console.log('Component state:', state);
```

---

## 🔒 Security Considerations

### Authentication
- JWTs expire after 1 hour
- Passwords hashed with bcrypt (10 rounds)
- Token required for all protected routes

### Authorization
- Role-based access control (RBAC)
- Middleware checks user role
- Users can only access their own data (unless admin/manager)

### Input Validation
- Zod schemas validate all inputs
- SQL injection prevented via parameterized queries
- XSS prevented via React's auto-escaping

### Rate Limiting
- 100 requests per 15 minutes per IP
- Prevents brute force attacks

### Security Headers
- Helmet.js adds security headers
- CORS configured for specific origins
- HTTPS enforced in production

---

## 📊 Performance

### Optimization Tips

**Database:**
- Indexes on foreign keys
- Connection pooling (MySQL2)
- Query optimization (EXPLAIN)

**API:**
- Pagination for large datasets
- Caching frequently accessed data
- Compress responses (gzip)

**Frontend:**
- Code splitting (Vite automatic)
- Lazy loading routes
- Image optimization

**Mobile:**
- Minimize bundle size
- Cache API responses
- Optimize images

---

## 🤝 Contributing

### Code Style

- Use TypeScript strict mode
- Follow ESLint rules
- Use Prettier for formatting
- Write meaningful commit messages

### Git Workflow

```bash
# Create feature branch
git checkout -b feature/new-feature

# Make changes and commit
git add .
git commit -m "Add new feature"

# Push and create PR
git push origin feature/new-feature
```

---

## 📚 Additional Resources

- **React Docs:** https://react.dev
- **Express Docs:** https://expressjs.com
- **MySQL Docs:** https://dev.mysql.com/doc/
- **TypeScript Docs:** https://www.typescriptlang.org/docs/
- **Tailwind CSS:** https://tailwindcss.com/docs

---

## 📞 Support

For technical issues, check:
1. This guide
2. Console/server logs
3. Database logs
4. Browser DevTools

**System is ready at:**
- Backend: http://localhost:3000
- Frontend: http://localhost:5173

For user documentation, see [USER_GUIDE.md](./USER_GUIDE.md)

For configuration details, see [CONFIGURATION.md](./CONFIGURATION.md)

