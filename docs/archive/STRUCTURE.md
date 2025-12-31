# Project Structure Overview

## Directory Structure

```
appointment-booking-system/
│
├── packages/
│   └── shared/                          # Shared TypeScript package
│       ├── src/
│       │   ├── types.ts                 # TypeScript interfaces & types
│       │   ├── validation.ts            # Zod validation schemas
│       │   ├── business-logic.ts        # Shared business logic
│       │   ├── utils.ts                 # Utility functions
│       │   └── index.ts                 # Package exports
│       ├── package.json
│       └── tsconfig.json
│
├── apps/
│   ├── backend/                         # Express API Backend
│   │   ├── src/
│   │   │   ├── controllers/
│   │   │   │   ├── auth.controller.ts   # Authentication logic
│   │   │   │   ├── appointment.controller.ts
│   │   │   │   ├── provider.controller.ts
│   │   │   │   ├── location.controller.ts
│   │   │   │   ├── admin.controller.ts
│   │   │   │   └── misc.controller.ts
│   │   │   ├── routes/
│   │   │   │   ├── auth.routes.ts
│   │   │   │   ├── appointment.routes.ts
│   │   │   │   ├── provider.routes.ts
│   │   │   │   ├── location.routes.ts
│   │   │   │   ├── admin.routes.ts
│   │   │   │   └── misc.routes.ts
│   │   │   ├── middleware/
│   │   │   │   ├── auth.ts              # JWT authentication
│   │   │   │   ├── validate.ts          # Request validation
│   │   │   │   └── error.ts             # Error handling
│   │   │   ├── database/
│   │   │   │   ├── connection.ts        # MySQL connection pool
│   │   │   │   ├── schema.sql           # Database schema
│   │   │   │   ├── migrate.ts           # Migration runner
│   │   │   │   └── seed.ts              # Seed data
│   │   │   └── index.ts                 # App entry point
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── .env.example
│   │
│   ├── web/                             # React Web Application
│   │   ├── src/
│   │   │   ├── components/
│   │   │   │   ├── Navbar.tsx
│   │   │   │   └── ProtectedRoute.tsx
│   │   │   ├── pages/
│   │   │   │   ├── LoginPage.tsx
│   │   │   │   ├── RegisterPage.tsx
│   │   │   │   ├── HomePage.tsx
│   │   │   │   ├── AppointmentsPage.tsx
│   │   │   │   ├── BookAppointmentPage.tsx
│   │   │   │   └── SchedulePage.tsx
│   │   │   ├── store/
│   │   │   │   └── authStore.ts         # Zustand state management
│   │   │   ├── lib/
│   │   │   │   └── api.ts               # Axios configuration
│   │   │   ├── main.tsx                 # App entry point
│   │   │   └── index.css                # Tailwind CSS
│   │   ├── public/
│   │   ├── index.html
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── vite.config.ts
│   │   ├── tailwind.config.js
│   │   └── postcss.config.js
│   │
│   └── mobile/                          # React Native Mobile App
│       ├── src/
│       │   ├── screens/
│       │   │   ├── LoginScreen.tsx
│       │   │   ├── HomeScreen.tsx
│       │   │   └── AppointmentsScreen.tsx
│       │   ├── store/
│       │   │   └── authStore.ts
│       │   └── lib/
│       │       └── api.ts
│       ├── App.tsx
│       ├── app.json
│       ├── package.json
│       ├── tsconfig.json
│       └── babel.config.js
│
├── package.json                         # Root package.json (workspaces)
├── tsconfig.json                        # Root TypeScript config
├── .gitignore
├── README.md
├── QUICKSTART.md
├── API_DOCS.md
└── DEPLOYMENT.md
```

## Technology Stack

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: MySQL 8.0+
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcryptjs
- **Validation**: Zod
- **Security**: Helmet, CORS, Rate Limiting
- **Database Client**: mysql2

### Web Frontend
- **Framework**: React 18
- **Language**: TypeScript
- **Build Tool**: Vite
- **Routing**: React Router v6
- **State Management**: Zustand
- **Forms**: React Hook Form
- **Validation**: Zod + @hookform/resolvers
- **HTTP Client**: Axios
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Date Handling**: date-fns

### Mobile App
- **Framework**: React Native
- **Platform**: Expo
- **Language**: TypeScript
- **Navigation**: React Navigation
- **State Management**: Zustand
- **HTTP Client**: Axios
- **Secure Storage**: Expo Secure Store
- **Icons**: Expo Vector Icons
- **Date Handling**: date-fns

### Shared Package
- **Language**: TypeScript
- **Validation**: Zod
- **Shared**: Types, interfaces, business logic, utilities

## Key Features Implementation

### 1. Authentication & Authorization
- JWT-based authentication
- Role-based access control (RBAC)
- Secure password hashing
- Protected routes/screens
- Token storage (localStorage/SecureStore)

### 2. Appointment Management
- Create, read, update, cancel appointments
- Conflict detection (overlapping times)
- Time off period checking
- Status tracking (pending, confirmed, completed, cancelled)
- Customer and provider views

### 3. Provider Scheduling
- Weekly working hours configuration
- Time off management (vacation, breaks, holidays)
- Available slot calculation
- Automatic notification of affected appointments

### 4. Location Management
- Multiple location support
- Provider assignment to locations
- Location search functionality
- Provider search by location

### 5. Notification System
- Vacation conflict notifications
- Appointment reminders (infrastructure ready)
- Real-time status updates
- Read/unread status tracking

### 6. Admin Features
- Business owner management
- User management (CRUD operations)
- Manager assignment
- Provider assignment
- System-wide oversight

## Database Schema

### Tables
1. **users** - All system users
2. **business_owners** - Business entities
3. **locations** - Physical locations
4. **appointments** - Appointment records
5. **working_hours** - Provider schedules
6. **time_off** - Provider unavailability
7. **provider_availability** - Real-time status
8. **notifications** - System notifications

### Key Relationships
- User → Business Owner (many-to-one)
- User → Location (many-to-one)
- Location → Business Owner (many-to-one)
- Appointment → Customer, Provider, Location (many-to-one)
- Working Hours → Provider (many-to-one)
- Time Off → Provider (many-to-one)

## API Architecture

### RESTful Endpoints
- `/api/auth/*` - Authentication
- `/api/appointments/*` - Appointment management
- `/api/providers/*` - Provider operations
- `/api/locations/*` - Location operations
- `/api/admin/*` - Admin operations
- `/api/notifications` - Notifications
- `/api/search/*` - Search functionality

### Middleware Stack
1. Helmet (security headers)
2. CORS (cross-origin resource sharing)
3. Rate limiting (100 req/15min)
4. Body parsing (JSON)
5. Authentication (JWT verification)
6. Authorization (role checking)
7. Validation (Zod schemas)
8. Error handling

## State Management

### Web (Zustand)
```typescript
interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (user, token) => void;
  logout: () => void;
}
```

### Mobile (Zustand + SecureStore)
```typescript
interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (user, token) => Promise<void>;
  logout: () => Promise<void>;
  loadAuth: () => Promise<void>;
}
```

## Shared Business Logic

### Appointment Validation
- `isAppointmentOnTimeOff()` - Checks vacation conflicts
- `hasConflictingAppointments()` - Detects scheduling conflicts
- `doTimeSlotsOverlap()` - Time overlap detection
- `getAvailableTimeSlots()` - Calculates available slots
- `calculateDuration()` - Appointment duration

### Utilities
- `DateUtils` - Date formatting and manipulation
- `ApiResponse` - Standardized API responses

## Security Features

1. **Authentication**
   - JWT tokens with expiration
   - Secure password hashing (bcrypt, 10 rounds)
   - Token-based stateless authentication

2. **Authorization**
   - Role-based access control
   - Route-level protection
   - Resource ownership validation

3. **Data Protection**
   - SQL injection prevention (parameterized queries)
   - XSS protection (React/React Native escaping)
   - CSRF protection (stateless JWT)
   - Secure storage (SecureStore for mobile)

4. **API Security**
   - Rate limiting
   - CORS configuration
   - Helmet security headers
   - Input validation (Zod schemas)

## Development Workflow

### 1. Local Development
```bash
# Terminal 1: Backend
cd apps/backend && npm run dev

# Terminal 2: Web
cd apps/web && npm run dev

# Terminal 3: Mobile (optional)
cd apps/mobile && npm start
```

### 2. Shared Package Updates
```bash
# Build shared package
npm run shared

# Backend and web will pick up changes via workspace resolution
```

### 3. Database Changes
```bash
# 1. Edit apps/backend/src/database/schema.sql
# 2. Run migration
npm run db:migrate --workspace=@appointment/backend
```

## Deployment Architecture

### Production Setup
```
┌─────────────┐
│   Users     │
└──────┬──────┘
       │
       ├──────┐
       │      │
┌──────▼───┐  ┌──────▼──────┐
│   Web    │  │   Mobile    │
│   App    │  │     App     │
└──────┬───┘  └──────┬──────┘
       │             │
       └──────┬──────┘
              │
        ┌─────▼─────┐
        │   Nginx   │
        │  Reverse  │
        │   Proxy   │
        └─────┬─────┘
              │
        ┌─────▼─────┐
        │  Backend  │
        │    API    │
        └─────┬─────┘
              │
        ┌─────▼─────┐
        │   MySQL   │
        │  Database │
        └───────────┘
```

## Performance Considerations

### Backend
- Connection pooling (10 connections)
- Parameterized queries (prevents SQL parsing overhead)
- Indexed database columns (email, dates, status, etc.)
- Efficient query joins

### Frontend
- Code splitting (React lazy loading ready)
- Optimized bundles (Vite optimization)
- Tailwind CSS purging (removes unused styles)
- API response caching (can be added)

### Mobile
- Expo optimization
- Native module usage where needed
- Efficient list rendering (can add FlatList virtualization)

## Testing Strategy (Ready for Implementation)

### Backend Tests
- Unit tests for business logic
- Integration tests for API endpoints
- Database transaction tests

### Frontend Tests
- Component tests (React Testing Library)
- Integration tests (user flows)
- E2E tests (Playwright/Cypress)

### Mobile Tests
- Component tests (React Native Testing Library)
- E2E tests (Detox)

## Future Enhancements

1. **Features**
   - Email notifications
   - SMS reminders
   - Payment integration
   - Calendar integration (Google, Apple)
   - Video consultations
   - Review/rating system

2. **Technical**
   - Redis caching
   - Websockets for real-time updates
   - Push notifications
   - Analytics dashboard
   - Automated testing
   - CI/CD pipeline

3. **Scalability**
   - Microservices architecture
   - Read replicas for database
   - CDN integration
   - Load balancing
   - Kubernetes deployment

## Documentation

- **README.md** - Project overview and features
- **QUICKSTART.md** - Quick setup guide
- **API_DOCS.md** - Complete API documentation
- **DEPLOYMENT.md** - Production deployment guide
- **STRUCTURE.md** - This file (architecture overview)

## Support & Maintenance

### Monitoring
- Application logs (PM2)
- Database performance
- API response times
- Error tracking

### Backups
- Daily database backups
- Configuration backups
- Code repository (Git)

### Updates
- Regular dependency updates
- Security patches
- Feature additions
- Bug fixes

---

**Last Updated**: December 2025
**Version**: 1.0.0
**Status**: Production Ready

