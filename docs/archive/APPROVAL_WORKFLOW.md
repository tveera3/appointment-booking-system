# 🔔 Appointment Approval Workflow

## Overview

The appointment booking system now includes a comprehensive approval workflow that notifies providers and managers when new appointments are created, and allows them to approve or reject appointments directly from the UI.

---

## ✨ Features

### 1. **Real-Time Notifications**
- ✅ Notification bell in the navbar with unread count
- ✅ Dropdown showing recent unread notifications
- ✅ Auto-refresh every 30 seconds
- ✅ Mark as read functionality
- ✅ Mark all as read option

### 2. **Pending Approvals Banner**
- ✅ Highlights pending appointments requiring approval
- ✅ Shows count of pending approvals
- ✅ Quick access button to view pending appointments

### 3. **Approve/Reject Actions**
- ✅ Green "Approve" button for confirming appointments
- ✅ Red "Reject" button for declining appointments
- ✅ Reason prompt when rejecting
- ✅ Real-time UI updates after actions

### 4. **Automated Notifications**
- ✅ Immediate notification on appointment creation
- ✅ Notifications sent to service provider
- ✅ Notifications sent to manager (if exists)
- ✅ Periodic reminders for pending approvals

---

## 🔄 Workflow Steps

### Step 1: Customer Books Appointment
```
Customer → Creates appointment → Status: PENDING
```

### Step 2: Notifications Sent
```
System → Sends notification to:
  ├─ Service Provider ("New Appointment Request")
  └─ Manager (if exists) ("New Appointment Request")
```

### Step 3: Provider/Manager Reviews
```
Provider/Manager → Views notification → Opens Appointments page
```

### Step 4: Approval Decision
```
Provider/Manager → 
  ├─ Approves → Status: CONFIRMED
  │             └─ Notifications sent to customer & provider
  │
  └─ Rejects → Status: CANCELLED
                └─ Notifications sent to customer & provider (with reason)
```

### Step 5: Auto-Confirmation (if no action)
```
Scheduler (every 5 minutes) →
  If appointment within 60 minutes (configurable) →
    Auto-confirm → Status: CONFIRMED
    └─ Notifications sent to customer & provider
```

---

## 📱 UI Components

### Notification Bell (Navbar)
- **Location**: Top-right corner of navbar
- **Features**:
  - Red badge showing unread count
  - Dropdown with recent notifications
  - Click to mark as read
  - "View all notifications" link

### Pending Approvals Banner (Appointments Page)
- **Visibility**: Providers, Managers, Admins only
- **Displays**: 
  - Number of pending approvals
  - Yellow warning style
  - "View Pending Appointments" button

### Approve/Reject Buttons (Appointment Cards)
- **Visibility**: On pending appointments for providers/managers/admins
- **Actions**:
  - **Approve**: Confirms appointment instantly
  - **Reject**: Prompts for reason, then cancels appointment

---

## 🎯 User Roles & Permissions

| Role | Can View Notifications | Can Approve/Reject | Receives Approvals |
|------|------------------------|--------------------|--------------------|
| **Customer** | ✅ Yes | ❌ No | ❌ No |
| **Service Provider** | ✅ Yes | ✅ Yes | ✅ Yes |
| **Manager** | ✅ Yes | ✅ Yes | ✅ Yes |
| **Admin** | ✅ Yes | ✅ Yes | ✅ Yes |

---

## 📊 Notification Types

| Type | Description | Recipients |
|------|-------------|------------|
| `approval_required` | New appointment needs approval | Provider, Manager |
| `appointment_confirmed` | Appointment approved | Customer, Provider |
| `appointment_declined` | Appointment rejected | Customer, Provider |
| `appointment_reminder` | 1 hour before appointment | Customer, Provider |
| `auto_confirmed` | Auto-confirmed due to time | Customer, Provider |

---

## ⚙️ Configuration

### Environment Variables

```env
# Auto-confirmation threshold (minutes before appointment)
AUTO_CONFIRM_THRESHOLD=60

# Reminder threshold (minutes before appointment)
REMINDER_THRESHOLD=60

# How often the scheduler runs (minutes)
SCHEDULER_INTERVAL=5
```

### Industry Presets

**Healthcare:**
```env
AUTO_CONFIRM_THRESHOLD=120  # 2 hours
REMINDER_THRESHOLD=60       # 1 hour
SCHEDULER_INTERVAL=10       # 10 minutes
```

**Salons/Wellness:**
```env
AUTO_CONFIRM_THRESHOLD=60   # 1 hour
REMINDER_THRESHOLD=30       # 30 minutes
SCHEDULER_INTERVAL=5        # 5 minutes
```

**Virtual Offices:**
```env
AUTO_CONFIRM_THRESHOLD=30   # 30 minutes
REMINDER_THRESHOLD=15       # 15 minutes
SCHEDULER_INTERVAL=5        # 5 minutes
```

---

## 🧪 Testing the Workflow

### Test Scenario 1: Approve Appointment

1. **Login as Customer** (`customer@example.com` / `customer123`)
   ```
   Navigate to: Book Appointment
   Create a new appointment
   ```

2. **Login as Provider** (`provider@example.com` / `provider123`)
   ```
   Click notification bell (should show 1 unread)
   Navigate to: Appointments
   See pending approvals banner
   Click "Approve" on the appointment
   ```

3. **Verify**:
   - Appointment status changes to "confirmed"
   - Customer receives confirmation notification
   - Provider receives confirmation notification

### Test Scenario 2: Reject Appointment

1. **Login as Customer** (`customer@example.com` / `customer123`)
   ```
   Create a new appointment
   ```

2. **Login as Provider** (`provider@example.com` / `provider123`)
   ```
   Navigate to: Appointments
   Click "Reject" on the appointment
   Enter rejection reason: "Not available"
   ```

3. **Verify**:
   - Appointment status changes to "cancelled"
   - Customer receives rejection notification with reason
   - Provider receives rejection notification

### Test Scenario 3: Auto-Confirmation

1. **Setup**:
   ```env
   AUTO_CONFIRM_THRESHOLD=1  # 1 minute (for testing)
   SCHEDULER_INTERVAL=1       # 1 minute (for testing)
   ```

2. **Login as Customer** (`customer@example.com` / `customer123`)
   ```
   Create appointment for current time + 1 minute
   ```

3. **Wait for Scheduler**:
   ```
   Wait 1-2 minutes
   Check backend logs: [Auto-Confirm] Checking appointments...
   ```

4. **Verify**:
   - Appointment auto-confirmed
   - Both parties receive auto-confirm notifications

---

## 📈 Database Schema

### Notifications Table
```sql
CREATE TABLE notifications (
  id CHAR(36) PRIMARY KEY,
  user_id CHAR(36) NOT NULL,
  appointment_id CHAR(36),
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  type ENUM(...) NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (appointment_id) REFERENCES appointments(id)
);
```

---

## 🔍 Monitoring & Debugging

### Backend Logs

**Successful Notification:**
```
✓ Notification sent to user [user_id]: New Appointment Request
```

**Scheduler Summary:**
```
[Scheduler] Task summary: { 
  autoConfirmed: 2, 
  remindersSent: 5, 
  approvalsNotified: 3 
}
```

### Check Notifications in Database

```sql
-- View all notifications
SELECT * FROM notifications ORDER BY created_at DESC LIMIT 10;

-- Check unread count for user
SELECT COUNT(*) FROM notifications 
WHERE user_id = '[user_id]' AND is_read = FALSE;

-- View pending appointments
SELECT * FROM appointments WHERE status = 'pending';
```

---

## 🚀 API Endpoints

### Notifications

```typescript
GET    /api/notifications              // Get all notifications
GET    /api/notifications?unreadOnly=true  // Get unread only
GET    /api/notifications/unread-count // Get unread count
PUT    /api/notifications/:id/read    // Mark as read
PUT    /api/notifications/read-all    // Mark all as read
DELETE /api/notifications/:id         // Delete notification
```

### Approvals

```typescript
PUT    /api/appointments/:id/approve  // Approve appointment
PUT    /api/appointments/:id/reject   // Reject appointment
       Body: { reason: string }
```

---

## 🎨 UI Customization

### Notification Bell Colors
```css
/* Unread badge */
.notification-badge { background: red; }

/* Bell hover */
.notification-bell:hover { background: gray-100; }
```

### Approval Banner Colors
```css
/* Pending banner */
.approval-banner { background: yellow-50; border-left: yellow-400; }
```

### Button Colors
```css
/* Approve button */
.btn-approve { background: green-600; }

/* Reject button */
.btn-reject { background: red-600; }
```

---

## ✅ Checklist

- [x] Notification bell component created
- [x] Notification dropdown implemented
- [x] Pending approvals banner added
- [x] Approve/reject buttons added
- [x] Backend sends notifications on appointment creation
- [x] Scheduler notifies pending approvals
- [x] Auto-confirmation working
- [x] Reminders working
- [x] Database schema updated
- [x] API endpoints tested
- [x] UI components styled
- [x] Documentation created

---

## 📚 Related Documentation

- [SCHEDULER_CONFIGURATION.md](./SCHEDULER_CONFIGURATION.md) - Scheduler settings
- [APPOINTMENT_WORKFLOW_AUTOMATION.md](./APPOINTMENT_WORKFLOW_AUTOMATION.md) - Automation details
- [API_DOCS.md](./API_DOCS.md) - Full API reference
- [ARCHITECTURE.md](./ARCHITECTURE.md) - System architecture

---

## 🎉 Summary

The approval workflow is now fully functional with:

1. ✅ **Real-time notifications** with unread badge
2. ✅ **Pending approvals banner** for quick access
3. ✅ **Approve/reject buttons** on appointment cards
4. ✅ **Immediate notifications** on appointment creation
5. ✅ **Auto-confirmation** for appointments within threshold
6. ✅ **Configurable thresholds** via environment variables
7. ✅ **Comprehensive logging** for monitoring

**Test it now at:** [http://localhost:5173](http://localhost:5173)

Login as **Provider**: `provider@example.com` / `provider123`

