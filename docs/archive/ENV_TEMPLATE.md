# Environment Variables Template

## Backend Configuration (.env file location: `apps/backend/.env`)

```env
# ============================================
# SERVER CONFIGURATION
# ============================================
PORT=3000
NODE_ENV=development

# ============================================
# DATABASE CONFIGURATION
# ============================================
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=password123
DB_NAME=appointment_booking

# ============================================
# JWT CONFIGURATION
# ============================================
JWT_SECRET=your_jwt_secret_key_change_in_production_minimum_32_characters_long_for_security
JWT_EXPIRES_IN=7d

# ============================================
# CORS CONFIGURATION
# ============================================
CORS_ORIGIN=http://localhost:5173,http://localhost:19006

# ============================================
# APPOINTMENT AUTOMATION SETTINGS
# ============================================

# Auto-Confirmation Threshold (in minutes)
# How long before appointment to auto-confirm if not manually approved
# Range: 1-1440 minutes (1 min to 24 hours)
# Default: 60 (1 hour)
# 
# Examples by industry:
#   - Restaurants/Quick Services: 15-30
#   - Hair Salons/Beauty: 30-60
#   - Healthcare/Medical: 120-180
#   - Legal/Consulting: 180-240
#   - Virtual Services: 5-15
AUTO_CONFIRM_THRESHOLD=60

# Reminder Threshold (in minutes)
# How long before appointment to send reminders
# Range: 5-2880 minutes (5 min to 48 hours)
# Default: 60 (1 hour)
#
# Examples by industry:
#   - Quick Services: 15-30
#   - Standard Services: 60-120
#   - Professional Services: 180-1440 (3 hrs to 1 day)
REMINDER_THRESHOLD=60

# Scheduler Interval (in minutes)
# How often the scheduler runs to check for tasks
# Range: 1-60 minutes
# Default: 5
#
# Recommendations:
#   - High volume/time-sensitive: 2-3
#   - Standard operations: 5-10
#   - Low volume: 10-15
SCHEDULER_INTERVAL=5
```

## Quick Setup

### 1. Copy Template
```bash
cd apps/backend
cp .env.example .env
# or create new file
nano .env
```

### 2. Update Values
- Change `DB_PASSWORD` to your MySQL password
- Change `JWT_SECRET` to a secure random string
- Adjust automation thresholds for your business

### 3. Restart Backend
```bash
npm run backend --workspace=@appointment/backend
```

## Industry Presets

### Healthcare / Medical
```env
AUTO_CONFIRM_THRESHOLD=180
REMINDER_THRESHOLD=120
SCHEDULER_INTERVAL=10
```

### Hair Salon / Beauty
```env
AUTO_CONFIRM_THRESHOLD=30
REMINDER_THRESHOLD=60
SCHEDULER_INTERVAL=5
```

### Restaurant / Dining
```env
AUTO_CONFIRM_THRESHOLD=15
REMINDER_THRESHOLD=30
SCHEDULER_INTERVAL=3
```

### Legal / Professional Services
```env
AUTO_CONFIRM_THRESHOLD=240
REMINDER_THRESHOLD=1440
SCHEDULER_INTERVAL=15
```

### Fitness / Personal Training
```env
AUTO_CONFIRM_THRESHOLD=60
REMINDER_THRESHOLD=120
SCHEDULER_INTERVAL=5
```

### Virtual / Online Services
```env
AUTO_CONFIRM_THRESHOLD=5
REMINDER_THRESHOLD=15
SCHEDULER_INTERVAL=2
```

## Validation

After starting the backend, check logs for:

```
[Scheduler] Configuration: {
  autoConfirmThreshold: '60 minutes',
  reminderThreshold: '60 minutes',
  schedulerInterval: '5 minutes'
}
```

This confirms your settings are loaded correctly.

## See Also

- `SCHEDULER_CONFIGURATION.md` - Detailed configuration guide
- `APPOINTMENT_WORKFLOW_AUTOMATION.md` - How automation works

