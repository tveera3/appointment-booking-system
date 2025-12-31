# Quick Start Guide

## Prerequisites Installation

### 1. Install Node.js
Download and install Node.js 18+ from https://nodejs.org/

Verify installation:
```bash
node --version
npm --version
```

### 2. Install MySQL
Download and install MySQL 8.0+ from https://dev.mysql.com/downloads/

### 3. Install Expo CLI (for mobile development)
```bash
npm install -g expo-cli
```

## Setup Steps

### Step 1: Install Dependencies
```bash
cd appointment-booking-system
npm install
```

### Step 2: Setup Database
```bash
# Login to MySQL
mysql -u root -p

# Create database
CREATE DATABASE appointment_booking;
exit

# Run migrations
cd apps/backend
npm run db:migrate

# Seed test data
npm run db:seed
```

### Step 3: Configure Backend
```bash
cd apps/backend
cp .env.example .env
# Edit .env with your MySQL credentials
```

### Step 4: Start Applications

**Terminal 1 - Backend:**
```bash
cd apps/backend
npm run dev
```

**Terminal 2 - Web App:**
```bash
cd apps/web
npm run dev
```

**Terminal 3 - Mobile App (optional):**
```bash
cd apps/mobile
npm start
```

## Test Accounts

After seeding the database, use these accounts:

- **Customer**: customer@example.com / customer123
- **Doctor**: provider@example.com / provider123
- **Manager**: manager@example.com / manager123
- **Admin**: admin@example.com / admin123

## Access Applications

- **Web App**: http://localhost:5173
- **Backend API**: http://localhost:3000
- **Mobile App**: Scan QR code with Expo Go app

## Common Commands

```bash
# Install all dependencies
npm install

# Build shared package
npm run shared

# Run backend
npm run backend

# Run web app
npm run web

# Run mobile app
npm run mobile

# Database migration
npm run db:migrate --workspace=@appointment/backend

# Database seed
npm run db:seed --workspace=@appointment/backend
```

## Troubleshooting

**Port already in use:**
```bash
# Kill process on port 3000 (backend)
lsof -ti:3000 | xargs kill -9

# Kill process on port 5173 (web)
lsof -ti:5173 | xargs kill -9
```

**Database connection error:**
- Check MySQL is running: `mysql.server status` (Mac) or check Services (Windows)
- Verify credentials in `apps/backend/.env`
- Ensure database exists: `SHOW DATABASES;` in MySQL

**Mobile app can't connect to API:**
- Change `API_BASE_URL` in `apps/mobile/src/lib/api.ts`
- Use your computer's IP address instead of localhost
- Example: `http://192.168.1.100:3000/api`

## Next Steps

1. Login with a test account
2. Explore the features based on your role
3. Try booking an appointment (as customer)
4. Set working hours (as service provider)
5. View all appointments (as manager/admin)

For detailed information, see the main README.md file.

