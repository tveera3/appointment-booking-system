# Scheduler Configuration Guide

## 🎛️ Configurable Settings

The appointment scheduler now supports **industry-specific configuration** to accommodate different business needs!

---

## 📋 Environment Variables

Add these to your `.env` file in `apps/backend/`:

```env
# Appointment Automation Settings (all values in minutes)

# Auto-Confirmation Threshold
# How long before appointment to auto-confirm if not manually approved
# Default: 60 minutes (1 hour)
AUTO_CONFIRM_THRESHOLD=60

# Reminder Threshold  
# How long before appointment to send reminders
# Default: 60 minutes (1 hour)
REMINDER_THRESHOLD=60

# Scheduler Interval
# How often the scheduler runs to check for tasks
# Default: 5 minutes
SCHEDULER_INTERVAL=5
```

---

## 🏢 Industry-Specific Examples

### Healthcare / Medical Practices
**Typical needs:** More advance notice, strict schedules

```env
AUTO_CONFIRM_THRESHOLD=180    # 3 hours - need time for prep
REMINDER_THRESHOLD=120        # 2 hours - patients need preparation time
SCHEDULER_INTERVAL=10         # 10 minutes - less frequent checks
```

**Use case:** Medical appointments need prep time, insurance verification, etc.

---

### Hair Salons / Beauty Services
**Typical needs:** Quick turnaround, flexible

```env
AUTO_CONFIRM_THRESHOLD=30     # 30 minutes - last-minute bookings OK
REMINDER_THRESHOLD=60         # 1 hour - standard reminder
SCHEDULER_INTERVAL=5          # 5 minutes - check frequently
```

**Use case:** Can accommodate walk-ins, quick confirmations needed

---

### Restaurants / Dining
**Typical needs:** Short notice, high volume

```env
AUTO_CONFIRM_THRESHOLD=15     # 15 minutes - very last-minute OK
REMINDER_THRESHOLD=30         # 30 minutes - quick reminder
SCHEDULER_INTERVAL=3          # 3 minutes - check very frequently
```

**Use case:** Table turnover, last-minute reservations common

---

### Legal / Consulting Services
**Typical needs:** Professional, advance planning

```env
AUTO_CONFIRM_THRESHOLD=240    # 4 hours - need adequate preparation
REMINDER_THRESHOLD=1440       # 24 hours - one day advance reminder
SCHEDULER_INTERVAL=15         # 15 minutes - less frequent
```

**Use case:** Meetings require preparation, document review, etc.

---

### Fitness / Personal Training
**Typical needs:** Moderate notice, flexible

```env
AUTO_CONFIRM_THRESHOLD=60     # 1 hour - standard
REMINDER_THRESHOLD=120        # 2 hours - time to prepare/travel
SCHEDULER_INTERVAL=5          # 5 minutes - standard
```

**Use case:** Clients need time to prepare gear, commute, etc.

---

### Virtual/Online Services
**Typical needs:** Very flexible, instant

```env
AUTO_CONFIRM_THRESHOLD=5      # 5 minutes - almost immediate
REMINDER_THRESHOLD=15         # 15 minutes - quick reminder
SCHEDULER_INTERVAL=2          # 2 minutes - check very frequently
```

**Use case:** No travel needed, can start quickly

---

### Educational / Tutoring
**Typical needs:** Structured schedules

```env
AUTO_CONFIRM_THRESHOLD=120    # 2 hours - adequate preparation
REMINDER_THRESHOLD=180        # 3 hours - students need reminder
SCHEDULER_INTERVAL=10         # 10 minutes - moderate frequency
```

**Use case:** Students need time to prepare materials, homework

---

## 🔧 How to Configure

### Option 1: Using .env File (Recommended)

1. Navigate to `apps/backend/`
2. Edit or create `.env` file:
   ```bash
   cd apps/backend
   nano .env
   ```

3. Add your configuration:
   ```env
   AUTO_CONFIRM_THRESHOLD=120
   REMINDER_THRESHOLD=180
   SCHEDULER_INTERVAL=10
   ```

4. Restart the backend:
   ```bash
   npm run backend --workspace=@appointment/backend
   ```

### Option 2: Using System Environment Variables

```bash
# Set before starting
export AUTO_CONFIRM_THRESHOLD=30
export REMINDER_THRESHOLD=60
export SCHEDULER_INTERVAL=5

# Then start backend
npm run backend --workspace=@appointment/backend
```

### Option 3: Docker/Production Deployment

```dockerfile
# In your Dockerfile or docker-compose.yml
environment:
  - AUTO_CONFIRM_THRESHOLD=60
  - REMINDER_THRESHOLD=120
  - SCHEDULER_INTERVAL=5
```

---

## ⚙️ Configuration Details

### AUTO_CONFIRM_THRESHOLD

**What it does:** Automatically confirms pending appointments when they are within this time window.

**Range:** 1 - 1440 minutes (1 min to 24 hours)

**Considerations:**
- ✅ **Shorter (5-30 min):** Flexible businesses, walk-ins welcome
- ✅ **Medium (60-120 min):** Standard appointment-based services
- ✅ **Longer (180-1440 min):** Professional services requiring preparation

**Example:**
```
Setting: AUTO_CONFIRM_THRESHOLD=120

Timeline:
10:00 AM - Customer books for 12:15 PM
10:05 AM - Provider notified (needs approval)
10:15 AM - Auto-confirmation triggers (within 2 hours)
10:15 AM - Status changes to CONFIRMED
```

---

### REMINDER_THRESHOLD

**What it does:** Sends reminder notifications to customer and provider this many minutes before the appointment.

**Range:** 5 - 2880 minutes (5 min to 48 hours)

**Considerations:**
- ✅ **Shorter (5-30 min):** Quick services, already at location
- ✅ **Medium (60-120 min):** Time to prepare and travel
- ✅ **Longer (180-1440 min):** Advance planning needed

**Example:**
```
Setting: REMINDER_THRESHOLD=180

Timeline:
10:00 AM - Appointment scheduled for 1:00 PM
10:00 AM - Reminder scheduled for 10:00 AM (3 hours before)
...time passes...
10:00 AM - Reminder sent: "Appointment in 3 hours"
```

---

### SCHEDULER_INTERVAL

**What it does:** How frequently the scheduler checks for tasks to perform.

**Range:** 1 - 60 minutes

**Considerations:**
- ✅ **Shorter (1-5 min):** High-volume, time-sensitive bookings
- ✅ **Medium (5-15 min):** Standard operations
- ✅ **Longer (15-60 min):** Low-volume, less time-critical

**Performance Impact:**
- Shorter intervals = More database queries but more responsive
- Longer intervals = Fewer queries but less precise timing

**Example:**
```
Setting: SCHEDULER_INTERVAL=5

Schedule:
00:00 - Check for tasks
00:05 - Check for tasks
00:10 - Check for tasks
... (continues every 5 minutes)
```

---

## 💡 Best Practices

### 1. Match Your Business Type
Choose settings that fit your industry and customer expectations.

### 2. Consider Travel Time
If customers need to travel, set longer reminder thresholds.

### 3. Balance Automation vs. Control
- More auto-confirmation = Less provider control but better UX
- Less auto-confirmation = More provider control but requires attention

### 4. Test Your Settings
Start with defaults, then adjust based on actual usage patterns.

### 5. Monitor Logs
Watch scheduler logs to see how often tasks run:
```bash
# Check logs
tail -f /path/to/backend/logs

# Look for:
[Scheduler] Configuration: { autoConfirmThreshold: '60 minutes', ... }
[Auto-Confirm] Checking appointments within 60 minutes
[Auto-Confirm] Found 3 appointments to auto-confirm
```

---

## 🧪 Testing Configuration

### Test Auto-Confirmation

```bash
# 1. Set a short threshold (for testing)
export AUTO_CONFIRM_THRESHOLD=10  # 10 minutes

# 2. Create appointment 8 minutes in the future
curl -X POST http://localhost:3000/api/appointments \
  -H "Authorization: Bearer <token>" \
  -d '{
    "serviceProviderId": "...",
    "appointmentDate": "2025-12-30T15:08:00",
    "duration": 30
  }'

# 3. Wait for scheduler to run (SCHEDULER_INTERVAL)
# 4. Check appointment status - should be 'confirmed'
```

### Test Reminders

```bash
# 1. Set reminder threshold
export REMINDER_THRESHOLD=20  # 20 minutes

# 2. Create confirmed appointment 18 minutes in future
# 3. Wait for scheduler
# 4. Check notifications - should have reminder
```

---

## 📊 Monitoring & Validation

### Check Current Configuration

The scheduler logs its configuration on startup:

```
[Scheduler] Configuration: {
  autoConfirmThreshold: '60 minutes',
  reminderThreshold: '60 minutes',
  schedulerInterval: '5 minutes'
}
```

### Validate Settings

```javascript
// Add this endpoint for testing (in misc.controller.ts)
export const getSchedulerConfig = (req, res) => {
  res.json({
    success: true,
    config: {
      autoConfirmThreshold: process.env.AUTO_CONFIRM_THRESHOLD || '60',
      reminderThreshold: process.env.REMINDER_THRESHOLD || '60',
      schedulerInterval: process.env.SCHEDULER_INTERVAL || '5',
    }
  });
};
```

---

## 🚨 Troubleshooting

### Configuration Not Applied

**Check:**
1. `.env` file exists in `apps/backend/`
2. Backend was restarted after changes
3. No typos in variable names
4. Values are valid numbers

**Solution:**
```bash
# Verify .env is loaded
cd apps/backend
cat .env | grep THRESHOLD

# Restart backend
npm run backend --workspace=@appointment/backend
```

### Settings Too Aggressive

**Symptom:** Too many auto-confirmations or reminders

**Solution:** Increase thresholds
```env
AUTO_CONFIRM_THRESHOLD=120  # Increase from 60
SCHEDULER_INTERVAL=10        # Reduce frequency
```

### Settings Too Conservative

**Symptom:** Appointments not confirmed in time, late reminders

**Solution:** Decrease thresholds
```env
AUTO_CONFIRM_THRESHOLD=30   # Decrease from 60
SCHEDULER_INTERVAL=3         # Increase frequency
```

---

## 🔐 Security Considerations

### Recommended for Production

```env
# Don't make intervals too short - can overload database
SCHEDULER_INTERVAL=5  # Minimum recommended: 2-3 minutes

# Don't make auto-confirm too long - defeats purpose
AUTO_CONFIRM_THRESHOLD=240  # Maximum recommended: 4 hours

# Consider time zones in your logic
```

---

## 📈 Performance Impact

### Database Load

| Interval | Queries/Hour | Impact |
|----------|--------------|--------|
| 1 min | ~60 | High |
| 3 min | ~20 | Medium-High |
| 5 min | ~12 | Medium (Recommended) |
| 10 min | ~6 | Low |
| 15 min | ~4 | Very Low |

### Recommendations by Scale

**Small (< 100 appointments/day):**
```env
SCHEDULER_INTERVAL=10  # Low database load
```

**Medium (100-1000 appointments/day):**
```env
SCHEDULER_INTERVAL=5   # Balanced
```

**Large (> 1000 appointments/day):**
```env
SCHEDULER_INTERVAL=3   # More responsive
# Consider implementing caching and optimization
```

---

## 🎯 Quick Reference

### Conservative (Professional Services)
```env
AUTO_CONFIRM_THRESHOLD=180
REMINDER_THRESHOLD=240
SCHEDULER_INTERVAL=10
```

### Balanced (Standard Services)
```env
AUTO_CONFIRM_THRESHOLD=60
REMINDER_THRESHOLD=60
SCHEDULER_INTERVAL=5
```

### Aggressive (Quick Services)
```env
AUTO_CONFIRM_THRESHOLD=15
REMINDER_THRESHOLD=30
SCHEDULER_INTERVAL=3
```

---

## 📝 Summary

✅ **Configurable via environment variables**  
✅ **Industry-specific presets available**  
✅ **Hot-reload on backend restart**  
✅ **Logged on startup for visibility**  
✅ **Safe defaults if not configured**  

---

## 🔗 Related Files

- `apps/backend/src/services/scheduler.ts` - Implementation
- `apps/backend/.env` - Configuration
- `APPOINTMENT_WORKFLOW_AUTOMATION.md` - Workflow details

