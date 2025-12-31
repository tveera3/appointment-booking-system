# 📅 Appointment Booking System

A comprehensive appointment booking system built with TypeScript, React, React Native, and MySQL. Supports customers, service providers, managers, and administrators with features like real-time notifications, approval workflows, and automated scheduling.

---

## 📖 Documentation

For detailed documentation, see the [`docs/`](./docs/) folder:

- **[User Guide](./docs/USER_GUIDE.md)** - How to use all features (customers, providers, managers, admins)
- **[Developer Guide](./docs/DEVELOPER_GUIDE.md)** - Architecture, API, development workflow
- **[Configuration Guide](./docs/CONFIGURATION.md)** - Environment variables, scheduler settings
- **[iOS Testing Guide](./docs/IOS_TESTING_GUIDE.md)** - Test the mobile app on iOS
- **[Mobile App Testing](./docs/MOBILE_APP_TESTING.md)** - Complete mobile testing guide
- **[Mobile Quick Start](./docs/MOBILE_QUICK_START.md)** - 5-minute mobile setup

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- MySQL 8.0+
- Git

### Installation (5 minutes)

```bash
# 1. Clone and install
git clone <repository-url>
cd appointment-booking-system
npm install

# 2. Setup MySQL
mysql -u root -p
CREATE DATABASE appointment_booking;
exit;

# 3. Configure environment
cd apps/backend
cp .env.example .env
# Edit .env with your MySQL password

# 4. Run migrations and seed data
npm run db:migrate --workspace=@appointment/backend
npm run db:seed --workspace=@appointment/backend

# 5. Start the application
npm run backend  # Terminal 1
npm run web      # Terminal 2
```

### Access the Application

- **Web App:** http://localhost:5173
- **API:** http://localhost:3000

### Test Accounts

| Role | Email | Password |
|------|-------|----------|
| Customer | customer@example.com | customer123 |
| Provider | provider@example.com | provider123 |
| Manager | manager@example.com | manager123 |
| Admin | admin@example.com | admin123 |

---

## ✨ Features

### For Customers
- 📅 Browse and book appointments with available providers
- ⏰ View availability in 30-minute time slots
- 🔄 Reschedule appointments with real-time availability
- 🔔 Receive notifications for confirmations, reminders, and updates
- 📱 Mobile app support (React Native)

### For Service Providers
- 🗓️ Manage working hours (daily schedule and specific dates)
- 🏖️ Set time-off periods (vacation, holidays)
- ✅ Approve or reject appointment requests
- 👥 View all appointments and customer information
- 🔔 Get notified about new bookings and reminders

### For Managers & Administrators
- 👥 **Unified Management Dashboard** - All admin functions in one place
- 👤 **User Management:** Create, activate/deactivate, change roles, delete users
  - Managers can create: Customers, Service Providers, Managers
  - Admins can create: All user types including other Admins
- 🏢 **Organizations:** Manage business owners and locations
- ⚙️ **System Settings:** Configure booking windows, scheduler (hierarchical by Business/Location/Provider)
- 📊 View all appointments across providers
- 🔄 Reschedule appointments on behalf of customers
- 📈 Monitor system usage

### Automated Features
- ⏰ **Auto-confirmation:** Appointments auto-confirm before start time (configurable via UI)
- 🔔 **Reminders:** Automatic reminders before appointments (configurable via UI)
- 📩 **Approval notifications:** Managers/providers notified of pending approvals
- ⚡ **Real-time updates:** Instant notification bell updates

### Configurable Booking Constraints 🆕
- 📅 **Booking window:** Control how far in advance customers can book (1-365 days)
- ⏱️ **Minimum notice:** Set minimum advance booking time (0-168 hours)
- 🎛️ **UI-based configuration:** Managers and admins can adjust settings without code changes
- 🏢 **Industry-adaptable:** Perfect for medical, education, beauty, facilities, and more

### Hierarchical Multi-Tenant Settings ⭐ NEW
- 🏗️ **4-Level Hierarchy:** Provider > Location > Business Owner > Global
- 🏢 **Multi-Business Support:** Different rules for different organizations
- 📍 **Location-Specific:** Custom settings per location
- 👤 **Provider Control:** Individual providers set their own constraints
- 🔄 **Cascade & Override:** More specific settings automatically override general ones

---

## 🏗️ Technology Stack

### Frontend
- **Web:** React 18, TypeScript, Vite, Tailwind CSS
- **Mobile:** React Native, Expo
- **State:** Zustand
- **Forms:** React Hook Form + Zod validation
- **API:** Axios

### Backend
- **Runtime:** Node.js, Express
- **Language:** TypeScript
- **Database:** MySQL 8
- **Auth:** JWT (JSON Web Tokens)
- **Security:** Helmet, CORS, Rate Limiting
- **Validation:** Zod schemas

### Architecture
- **Monorepo:** Workspace-based with shared business logic
- **API:** RESTful endpoints
- **Real-time:** Polling-based notifications (30s interval)
- **Scheduler:** Background task runner for automation

---

## 📱 Key Workflows

### Booking an Appointment

1. **Customer** selects location and provider
2. System shows **available time slots** based on working hours
3. Customer selects date and time, adds notes
4. Appointment created with **status: pending**
5. **Provider/Manager** receives notification
6. Provider **approves or rejects** the appointment
7. Customer receives confirmation notification
8. **Reminder sent** 1 hour before appointment
9. **Auto-confirm** if no action taken before threshold

### Managing Schedule (Provider)

1. Set **working hours** for each day (e.g., Mon-Fri 9am-5pm)
2. Add **specific dates** for exceptions (e.g., shorter hours on holidays)
3. Set **time-off** periods (vacation, breaks)
4. System automatically:
   - Shows only available slots to customers
   - Blocks bookings during time-off
   - Validates appointments against working hours

### Rescheduling

1. Customer or Manager clicks **"Reschedule"**
2. Selects new date
3. System shows **provider's availability** for that date
4. Select new time from available slots
5. Old appointment marked **"rescheduled"**
6. New appointment created as **"pending"**
7. Notifications sent to all parties

---

## 📖 Documentation

- **[USER_GUIDE.md](./USER_GUIDE.md)** - How to use the system (all roles)
- **[DEVELOPER_GUIDE.md](./DEVELOPER_GUIDE.md)** - Technical documentation, API reference
- **[CONFIGURATION.md](./CONFIGURATION.md)** - Environment variables and settings

---

## 🔧 Configuration

### Quick Settings

Edit `apps/backend/.env`:

```env
# Database
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_DATABASE=appointment_booking

# Auto-confirmation (minutes before appointment)
AUTO_CONFIRM_THRESHOLD=60

# Reminders (minutes before appointment)
REMINDER_THRESHOLD=60

# Scheduler check interval (minutes)
SCHEDULER_INTERVAL=5
```

**Industry Presets:**

| Industry | Auto-Confirm | Reminder | Check Interval |
|----------|--------------|----------|----------------|
| Healthcare | 120 min | 60 min | 10 min |
| Salons/Wellness | 60 min | 30 min | 5 min |
| Virtual Offices | 30 min | 15 min | 5 min |
| General | 60 min | 60 min | 5 min |

---

## 🚀 Deployment

### Production Checklist

- [ ] Set `NODE_ENV=production`
- [ ] Use strong `JWT_SECRET` (32+ characters)
- [ ] Configure production database
- [ ] Set up SSL/HTTPS
- [ ] Configure CORS for production domains
- [ ] Set up automated backups
- [ ] Configure monitoring and logging
- [ ] Test all workflows thoroughly

### Build Commands

```bash
# Build all packages
npm run build

# Build specific packages
npm run build --workspace=@appointment/shared
npm run build --workspace=@appointment/backend
npm run build --workspace=@appointment/web
```

---

## 🤝 Support

### Common Issues

**Backend won't start:**
- Check MySQL is running: `mysql.server status`
- Verify `.env` file exists with correct credentials
- Check port 3000 is not in use: `lsof -i :3000`

**Frontend shows blank page:**
- Check browser console for errors
- Verify backend is running
- Clear browser cache and hard reload

**Time slots not showing:**
- Ensure provider has set working hours
- Check the correct day of week
- Verify no time-off periods conflict

**Database issues:**
- Re-run migrations: `npm run db:migrate --workspace=@appointment/backend`
- Check MySQL error logs

### Get Help

See detailed troubleshooting in [DEVELOPER_GUIDE.md](./DEVELOPER_GUIDE.md)

---

## 📄 License

MIT License - See LICENSE file for details

---

## 🎉 Ready to Go!

Your appointment booking system is ready. Start the backend and web app, then visit http://localhost:5173 to begin!

For detailed usage instructions, see [USER_GUIDE.md](./USER_GUIDE.md)

For development and API documentation, see [DEVELOPER_GUIDE.md](./DEVELOPER_GUIDE.md)
