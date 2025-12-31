# Appointment Workflow & Automation

## ✅ New Features Implemented

### 1. Auto-Confirmation System
**Appointments within 1 hour are automatically confirmed**

- Runs every 5 minutes
- Finds pending appointments within the next 60 minutes
- Auto-confirms them to avoid last-minute issues
- Sends confirmation notifications to both customer and provider

### 2. Appointment Reminders
**1-hour before appointment reminder system**

- Sends reminders 55-60 minutes before appointment
- Notifies both customer and provider
- Includes appointment details and location
- Only sent once (checks if reminder was already sent)

### 3. Approval Workflow
**Providers and managers can approve/reject appointments**

- Pending appointments require approval
- Providers receive notifications for new appointment requests
- Managers also notified (if assigned)
- Providers/managers can approve or reject with reason

### 4. Notifications System
**Real-time notification system for all appointment events**

- Unread count API
- Mark as read functionality
- Multiple notification types
- Filtered by user

---

## 🔄 Appointment Workflow

### Step 1: Customer Books Appointment
```
Customer → Book Appointment → Status: PENDING
                              ↓
                    Notification sent to:
                    • Provider (approval needed)
                    • Manager (if exists)
```

### Step 2: Approval Process

#### Option A: More than 1 hour away
```
Provider/Manager → Review Appointment
                ↓
        Approve or Reject?
               ↓
    ┌──────────┴──────────┐
    ↓                      ↓
APPROVED              REJECTED
Status: CONFIRMED    Status: CANCELLED
Customer notified    Customer notified (with reason)
```

#### Option B: Less than 1 hour away
```
Scheduler (Auto) → Auto-confirm
                      ↓
              Status: CONFIRMED
              Customer & Provider notified
```

### Step 3: Reminder
```
55-60 minutes before appointment
              ↓
        Send Reminders
              ↓
    Customer & Provider notified
    "Your appointment is in 1 hour"
```

### Step 4: Appointment Time
```
Appointment occurs
Provider can mark as:
• COMPLETED
• RESCHEDULED
• CANCELLED (no-show)
```

---

## 📊 Scheduler Tasks

The scheduler runs **every 5 minutes** and performs:

### Task 1: Auto-Confirmation
**When:** Every 5 minutes  
**Action:** Confirm pending appointments within 1 hour

```typescript
// Finds appointments matching:
- status = 'pending'
- appointment_date BETWEEN now AND now + 1 hour

// Then:
1. Updates status to 'confirmed'
2. Creates notification for customer
3. Creates notification for provider
```

### Task 2: Send Reminders
**When:** Every 5 minutes  
**Action:** Send 1-hour reminders

```typescript
// Finds appointments matching:
- status = 'confirmed'
- appointment_date BETWEEN now + 55min AND now + 60min
- No reminder sent in last 2 hours

// Then:
1. Creates reminder notification for customer
2. Creates reminder notification for provider
```

### Task 3: Notify Pending Approvals
**When:** Every 5 minutes  
**Action:** Remind about pending approvals

```typescript
// Finds appointments matching:
- status = 'pending'
- appointment_date > now + 1 hour
- No approval notification in last 1 hour

// Then:
1. Notifies provider about pending approval
2. Notifies manager (if exists)
```

---

## 🔔 Notification Types

| Type | When Sent | Recipients |
|------|-----------|------------|
| `approval_required` | New appointment booked | Provider, Manager |
| `appointment_confirmed` | Appointment approved/auto-confirmed | Customer, Provider |
| `appointment_rejected` | Appointment rejected | Customer |
| `appointment_reminder` | 1 hour before appointment | Customer, Provider |
| `vacation_conflict` | Appointment on vacation day | Customer, Provider |
| `reschedule_request` | Customer requests reschedule | Provider |
| `general` | System messages | Relevant users |

---

## 🛠️ API Endpoints

### Notifications

#### Get Notifications
```http
GET /api/notifications
GET /api/notifications?unreadOnly=true
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "user_id": "uuid",
      "appointment_id": "uuid",
      "title": "Appointment Confirmed",
      "message": "Your appointment on 12/30/2025 has been confirmed",
      "type": "appointment_confirmed",
      "is_read": false,
      "created_at": "2025-12-30T10:00:00Z",
      "appointment_date": "2025-12-30T14:00:00Z",
      "appointment_status": "confirmed"
    }
  ]
}
```

#### Get Unread Count
```http
GET /api/notifications/unread-count
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "unreadCount": 3
  }
}
```

#### Mark as Read
```http
PUT /api/notifications/:id/read
Authorization: Bearer <token>
```

#### Mark All as Read
```http
PUT /api/notifications/read-all
Authorization: Bearer <token>
```

#### Delete Notification
```http
DELETE /api/notifications/:id
Authorization: Bearer <token>
```

### Appointment Approval

#### Approve Appointment
```http
PUT /api/appointments/:id/approve
Authorization: Bearer <token>
Roles: SERVICE_PROVIDER, MANAGER, ADMIN
```

**Response:**
```json
{
  "success": true,
  "message": "Appointment approved successfully",
  "data": {
    "status": "confirmed"
  }
}
```

#### Reject Appointment
```http
PUT /api/appointments/:id/reject
Authorization: Bearer <token>
Roles: SERVICE_PROVIDER, MANAGER, ADMIN

{
  "reason": "Not available at this time"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Appointment rejected",
  "data": {
    "status": "cancelled"
  }
}
```

---

## 📋 Database Schema Updates

### Notifications Table
```sql
CREATE TABLE notifications (
  id CHAR(36) PRIMARY KEY,
  user_id CHAR(36) NOT NULL,
  appointment_id CHAR(36),              -- NEW
  title VARCHAR(255) NOT NULL,          -- NEW
  message TEXT NOT NULL,
  type ENUM(                            -- UPDATED
    'appointment_reminder',
    'appointment_confirmed',            -- NEW
    'appointment_rejected',             -- NEW
    'approval_required',                -- NEW
    'vacation_conflict',
    'reschedule_request',
    'general'
  ) NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (appointment_id) REFERENCES appointments(id),  -- NEW
  INDEX idx_user_read (user_id, is_read),
  INDEX idx_appointment (appointment_id),                    -- NEW
  INDEX idx_created (created_at)
);
```

---

## 🎯 Use Cases

### Use Case 1: Customer Books Appointment 2 Days in Advance

1. **T+0 min:** Customer books → Status: PENDING
2. **T+5 min:** Provider receives "approval_required" notification
3. **T+30 min:** Provider approves → Status: CONFIRMED
4. **T+47h 55min:** Both receive "appointment_reminder" (1 hour before)
5. **T+48h:** Appointment time

### Use Case 2: Customer Books Last-Minute (45 minutes before)

1. **T+0 min:** Customer books → Status: PENDING
2. **T+5 min:** Provider receives "approval_required" notification
3. **T+15 min:** Auto-confirmation kicks in → Status: CONFIRMED
4. **NO REMINDER** (appointment is less than 1 hour away when confirmed)
5. **T+45 min:** Appointment time

### Use Case 3: Provider Rejects Appointment

1. Customer books → Status: PENDING
2. Provider receives notification
3. Provider clicks "Reject" with reason: "Fully booked"
4. Status: CANCELLED
5. Customer receives "appointment_rejected" notification

### Use Case 4: No Action Taken, Auto-Confirmation

1. **08:00 AM:** Customer books for 10:00 AM → Status: PENDING
2. **08:05 AM:** Provider notified
3. **Provider doesn't respond**
4. **09:05 AM:** Auto-confirmation runs → Status: CONFIRMED
5. **09:05 AM:** Both receive "appointment_confirmed" notification

---

## ⚙️ Configuration

### Scheduler Settings

Location: `apps/backend/src/services/scheduler.ts`

```typescript
// Auto-confirmation window
const oneHourFromNow = new Date(Date.now() + 60 * 60 * 1000);

// Reminder window (55-60 minutes)
const fiftyFiveMinutesFromNow = new Date(Date.now() + 55 * 60 * 1000);

// Scheduler interval
setInterval(runScheduledTasks, 5 * 60 * 1000); // 5 minutes
```

### Customization Options

1. **Change auto-confirmation window:**
   - Modify `oneHourFromNow` calculation
   - Example: 2 hours = `2 * 60 * 60 * 1000`

2. **Change reminder timing:**
   - Modify `fiftyFiveMinutesFromNow` and `oneHourFromNow`
   - Example: 30 min reminder = `30 * 60 * 1000`

3. **Change scheduler frequency:**
   - Modify `setInterval` parameter
   - Example: Every minute = `60 * 1000`

4. **Disable auto-confirmation:**
   - Comment out `autoConfirmUpcomingAppointments()` in `runScheduledTasks()`

---

## 🧪 Testing

### Test Auto-Confirmation

```bash
# Create appointment 45 minutes in the future
curl -X POST http://localhost:3000/api/appointments \
  -H "Authorization: Bearer <customer-token>" \
  -H "Content-Type: application/json" \
  -d '{
    "serviceProviderId": "provider-id",
    "appointmentDate": "2025-12-30T15:45:00",
    "duration": 30,
    "notes": "Test auto-confirmation"
  }'

# Wait 5-10 minutes for scheduler to run
# Check appointment status (should be 'confirmed')
curl http://localhost:3000/api/appointments/<appointment-id> \
  -H "Authorization: Bearer <customer-token>"

# Check notifications
curl http://localhost:3000/api/notifications \
  -H "Authorization: Bearer <customer-token>"
```

### Test Approval Workflow

```bash
# 1. Create appointment (as customer)
# 2. Check provider notifications
curl http://localhost:3000/api/notifications \
  -H "Authorization: Bearer <provider-token>"

# 3. Approve appointment
curl -X PUT http://localhost:3000/api/appointments/<id>/approve \
  -H "Authorization: Bearer <provider-token>"

# 4. Check customer notifications
curl http://localhost:3000/api/notifications \
  -H "Authorization: Bearer <customer-token>"
```

### Test Reminders

```bash
# Create appointment exactly 58 minutes in the future
# Wait for scheduler to run (5-10 min)
# Check notifications for both customer and provider
```

---

## 📈 Monitoring

### Scheduler Logs

Check console output for scheduler activity:

```
[Scheduler] Running scheduled tasks at 2025-12-30T06:22:17.189Z
[Auto-Confirm] Found 2 appointments to auto-confirm
[Auto-Confirm] Confirmed appointment abc-123
[Auto-Confirm] Confirmed appointment def-456
[Reminders] Sending 3 reminders
[Reminders] Sent reminder for appointment ghi-789
[Approvals] Notifying about 1 pending appointments
[Scheduler] Task summary: { 
  autoConfirmed: 2, 
  remindersSent: 3, 
  approvalsNotified: 1 
}
```

### Database Queries

```sql
-- Check pending appointments
SELECT * FROM appointments WHERE status = 'pending';

-- Check notifications
SELECT * FROM notifications ORDER BY created_at DESC LIMIT 10;

-- Check unread notifications per user
SELECT user_id, COUNT(*) as unread_count 
FROM notifications 
WHERE is_read = FALSE 
GROUP BY user_id;

-- Check auto-confirmed appointments today
SELECT * FROM appointments 
WHERE status = 'confirmed' 
AND DATE(updated_at) = CURDATE()
AND created_at < DATE_SUB(updated_at, INTERVAL 1 MINUTE);
```

---

## 🚀 Benefits

1. **Reduced No-Shows:** Auto-confirmation ensures appointments are valid
2. **Better Communication:** Real-time notifications keep everyone informed
3. **Time Savings:** Automated approval for last-minute bookings
4. **Improved Experience:** Reminders help customers remember appointments
5. **Provider Control:** Can still manually approve/reject when needed
6. **Audit Trail:** All notifications logged in database

---

## 🔍 Troubleshooting

### Scheduler Not Running

**Check:**
1. Backend logs show "Scheduler started"
2. No errors in console
3. Database connection working

**Solution:**
```bash
# Restart backend
npm run backend --workspace=@appointment/backend
```

### Notifications Not Appearing

**Check:**
1. `notifications` table exists and has correct schema
2. Foreign keys properly set up
3. User authenticated correctly

**Solution:**
```sql
-- Check notifications table
DESC notifications;

-- Check recent notifications
SELECT * FROM notifications ORDER BY created_at DESC LIMIT 5;
```

### Auto-Confirmation Not Working

**Check:**
1. Appointments are in `pending` status
2. Appointment dates are within 1 hour
3. Scheduler is running

**Test:**
```bash
# Check scheduler logs
tail -f /path/to/backend/logs

# Manually trigger (for testing)
# Add this endpoint in misc.controller.ts:
GET /api/admin/run-scheduler
```

---

## 📚 Related Files

- `apps/backend/src/services/scheduler.ts` - Scheduler logic
- `apps/backend/src/controllers/notification.controller.ts` - Notifications API
- `apps/backend/src/controllers/appointment.controller.ts` - Approval actions
- `apps/backend/src/routes/notification.routes.ts` - Notification routes
- `apps/backend/src/index.ts` - Scheduler initialization
- `apps/backend/src/database/schema.sql` - Updated schema

---

## 🎉 Summary

The appointment booking system now includes:

✅ **Auto-confirmation** for appointments within 1 hour  
✅ **1-hour reminders** for confirmed appointments  
✅ **Approval workflow** for providers and managers  
✅ **Real-time notifications** for all events  
✅ **Background scheduler** running every 5 minutes  
✅ **Complete API** for managing notifications  

The system is fully automated while still giving providers control over their appointments!

