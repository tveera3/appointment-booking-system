# 📅 Booking Window Configuration

## Overview

The Appointment Booking System now includes a **configurable booking window** that allows managers and administrators to control:

- **How far in advance** customers can book appointments (max days ahead)
- **Minimum advance notice** required for bookings (min hours ahead)
- **Auto-confirmation timing** for pending appointments
- **Reminder notification timing** before appointments

This feature makes the system adaptable to different business needs across various industries.

---

## 🎯 Key Features

### 1. Maximum Booking Days Ahead
- **Default:** 90 days
- **Range:** 1-365 days
- **Purpose:** Limits how far into the future customers can schedule appointments
- **Use Case:** 
  - Medical practices: 60-90 days
  - Hair salons: 30-60 days
  - Educational institutions: 180-365 days
  - Facility bookings: 30-90 days

### 2. Minimum Booking Hours Ahead
- **Default:** 1 hour
- **Range:** 0-168 hours (7 days)
- **Purpose:** Ensures adequate preparation time before appointments
- **Use Case:**
  - Walk-in services: 0 hours
  - Standard appointments: 1-2 hours
  - Special services: 24-48 hours
  - Major consultations: 48-168 hours

### 3. Auto-Confirmation Hours
- **Default:** 1 hour
- **Range:** 0-168 hours
- **Purpose:** Automatically confirms pending appointments before the appointment time
- **Previously:** Configured via environment variables
- **Now:** Configurable through UI

### 4. Reminder Hours
- **Default:** 1 hour
- **Range:** 0-168 hours
- **Purpose:** Sends notification reminders before appointments
- **Previously:** Configured via environment variables
- **Now:** Configurable through UI

---

## 🔧 Technical Implementation

### Database Schema

```sql
CREATE TABLE system_settings (
  id INT PRIMARY KEY AUTO_INCREMENT,
  setting_key VARCHAR(100) UNIQUE NOT NULL,
  setting_value TEXT NOT NULL,
  description TEXT,
  updated_by CHAR(36),
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_setting_key (setting_key)
);

-- Default settings
INSERT INTO system_settings (setting_key, setting_value, description) VALUES
  ('max_booking_days_ahead', '90', 'Maximum number of days in advance that appointments can be booked'),
  ('min_booking_hours_ahead', '1', 'Minimum number of hours in advance that appointments must be booked'),
  ('auto_confirm_hours', '1', 'Hours before appointment to auto-confirm if pending'),
  ('reminder_hours', '1', 'Hours before appointment to send reminder notification');
```

### API Endpoints

#### Get All Settings (Managers & Admins)
```http
GET /api/settings
Authorization: Bearer <token>

Response:
{
  "success": true,
  "data": {
    "max_booking_days_ahead": {
      "value": "90",
      "description": "Maximum number of days in advance...",
      "updatedAt": "2025-12-30T10:00:00Z"
    },
    ...
  }
}
```

#### Get Specific Setting (Managers & Admins)
```http
GET /api/settings/:key
Authorization: Bearer <token>

Response:
{
  "success": true,
  "data": {
    "key": "max_booking_days_ahead",
    "value": "90",
    "description": "Maximum number of days in advance...",
    "updatedAt": "2025-12-30T10:00:00Z"
  }
}
```

#### Update Setting (Managers & Admins)
```http
PUT /api/settings/:key
Authorization: Bearer <token>
Content-Type: application/json

{
  "value": "120"
}

Response:
{
  "success": true,
  "message": "Setting updated successfully",
  "data": {
    "key": "max_booking_days_ahead",
    "value": "120"
  }
}
```

#### Get Booking Constraints (Public - for booking pages)
```http
GET /api/settings/booking-constraints

Response:
{
  "success": true,
  "data": {
    "maxBookingDaysAhead": 90,
    "minBookingHoursAhead": 1,
    "maxDate": "2026-03-30",
    "minDateTime": "2025-12-30T11:00:00Z"
  }
}
```

### Validation Logic

#### Appointment Creation
```typescript
// In appointment.controller.ts
export const createAppointment = async (req: AuthRequest, res: Response) => {
  // 1. Fetch booking constraints from system_settings
  const bookingSettings = await query(
    `SELECT setting_key, setting_value 
     FROM system_settings 
     WHERE setting_key IN ('max_booking_days_ahead', 'min_booking_hours_ahead')`
  );
  
  // 2. Validate appointment date is within allowed window
  const appointmentDate = new Date(validatedData.appointmentDate);
  const maxDate = new Date();
  maxDate.setDate(maxDate.getDate() + maxBookingDaysAhead);
  
  if (appointmentDate > maxDate) {
    return res.status(400).json({
      error: `Appointments can only be booked up to ${maxBookingDaysAhead} days in advance`
    });
  }
  
  // 3. Validate minimum advance notice
  const appointmentDateTime = new Date(validatedData.appointmentDate + 'T' + validatedData.startTime);
  const minDateTime = new Date();
  minDateTime.setHours(minDateTime.getHours() + minBookingHoursAhead);
  
  if (appointmentDateTime < minDateTime) {
    return res.status(400).json({
      error: `Appointments must be booked at least ${minBookingHoursAhead} hour(s) in advance`
    });
  }
  
  // ... continue with appointment creation
};
```

---

## 🎨 User Interface

### Settings Page (`/settings`)
**Access:** Managers and Administrators only

The settings page provides an intuitive interface to configure all booking parameters:

#### Sections:

1. **Booking Window**
   - Maximum Booking Days Ahead (1-365 days)
   - Minimum Booking Hours Ahead (0-168 hours)

2. **Automated Scheduler**
   - Auto-Confirm Hours Before Appointment (0-168 hours)
   - Reminder Hours Before Appointment (0-168 hours)

3. **Information Display**
   - Current values
   - Descriptions for each setting
   - Last updated timestamp
   - Helpful context about setting impact

#### Features:
- ✅ Real-time validation
- ✅ Range constraints (prevents invalid values)
- ✅ Success/error feedback
- ✅ Reset to previous values
- ✅ Save all settings at once
- ✅ Informative help text

### Book Appointment Page Updates

When customers book appointments:
- Date picker automatically restricts to valid date range
- Shows helper text: "You can book appointments up to X days in advance"
- Backend validation ensures compliance with settings
- Clear error messages if constraints are violated

---

## 📋 Usage Examples

### Example 1: Medical Practice
```typescript
// Settings for a medical practice
{
  max_booking_days_ahead: 60,      // Book up to 2 months ahead
  min_booking_hours_ahead: 2,      // At least 2 hours notice
  auto_confirm_hours: 24,          // Auto-confirm 1 day before
  reminder_hours: 24               // Remind 1 day before
}
```

### Example 2: Walk-in Hair Salon
```typescript
// Settings for a walk-in salon with online booking
{
  max_booking_days_ahead: 14,      // Book up to 2 weeks ahead
  min_booking_hours_ahead: 0,      // Allow immediate bookings
  auto_confirm_hours: 2,           // Auto-confirm 2 hours before
  reminder_hours: 2                // Remind 2 hours before
}
```

### Example 3: School/University Booking
```typescript
// Settings for semester-based bookings
{
  max_booking_days_ahead: 180,     // Book up to 6 months ahead
  min_booking_hours_ahead: 48,     // At least 2 days notice
  auto_confirm_hours: 72,          // Auto-confirm 3 days before
  reminder_hours: 48               // Remind 2 days before
}
```

### Example 4: Conference Room Booking
```typescript
// Settings for office space/facilities
{
  max_booking_days_ahead: 30,      // Book up to 1 month ahead
  min_booking_hours_ahead: 1,      // At least 1 hour notice
  auto_confirm_hours: 1,           // Auto-confirm 1 hour before
  reminder_hours: 1                // Remind 1 hour before
}
```

---

## 🚀 Setup & Migration

### 1. Run Migration

```bash
cd apps/backend
npm run db:migrate:system-settings
```

This will:
- Create the `system_settings` table
- Insert default values for all settings
- Add necessary indexes

### 2. Access Settings Page

1. Log in as **Manager** or **Admin**
2. Navigate to **Settings** in the navigation bar
3. Configure your preferred values
4. Click **Save All Settings**

### 3. Test Booking Constraints

1. Log in as a **Customer**
2. Try to book an appointment
3. Verify that:
   - Date picker only allows dates within the configured window
   - Backend rejects dates outside the window
   - Error messages are clear and helpful

---

## 🔒 Security & Permissions

### Role-Based Access Control

| Role | View Settings | Update Settings | View Constraints |
|------|---------------|-----------------|------------------|
| Customer | ❌ | ❌ | ✅ (implicit) |
| Service Provider | ❌ | ❌ | ❌ |
| Manager | ✅ | ✅ | ✅ |
| Admin | ✅ | ✅ | ✅ |

### Validation Rules

1. **Range Validation:**
   - `max_booking_days_ahead`: 1-365 days
   - `min_booking_hours_ahead`: 0-168 hours
   - `auto_confirm_hours`: 0-168 hours
   - `reminder_hours`: 0-168 hours

2. **Type Validation:**
   - All values must be positive integers
   - Non-numeric values are rejected

3. **Business Logic:**
   - Settings are applied to **new bookings only**
   - Existing appointments are **not affected**
   - Changes take effect **immediately**

---

## 📊 Impact & Benefits

### For Business Owners
- ✅ **Flexibility:** Adapt to different business models
- ✅ **Control:** Manage customer expectations
- ✅ **Efficiency:** Reduce last-minute booking issues
- ✅ **Planning:** Better resource allocation

### For Customers
- ✅ **Clarity:** Know how far ahead they can book
- ✅ **Convenience:** UI prevents invalid date selection
- ✅ **Feedback:** Clear error messages

### For Administrators
- ✅ **Easy Configuration:** No code changes required
- ✅ **Audit Trail:** Track who changed settings and when
- ✅ **Real-time Updates:** Changes apply immediately

---

## 🐛 Troubleshooting

### Issue: Settings not saving
**Solution:** Check that:
- You're logged in as Manager or Admin
- Values are within valid ranges
- Backend is running and connected to database

### Issue: Customers see different max date
**Solution:** 
- Clear browser cache
- Refresh the booking page
- Check backend logs for errors

### Issue: Migration failed
**Solution:**
```bash
# Check if table already exists
mysql -u root -p appointment_booking -e "SHOW TABLES LIKE 'system_settings';"

# If exists, manually insert default settings
mysql -u root -p appointment_booking -e "
INSERT IGNORE INTO system_settings (setting_key, setting_value, description) VALUES
  ('max_booking_days_ahead', '90', 'Maximum number of days in advance that appointments can be booked'),
  ('min_booking_hours_ahead', '1', 'Minimum number of hours in advance that appointments must be booked'),
  ('auto_confirm_hours', '1', 'Hours before appointment to auto-confirm if pending'),
  ('reminder_hours', '1', 'Hours before appointment to send reminder notification');
"
```

---

## 🔮 Future Enhancements

Potential additions to the configuration system:

1. **Per-Location Settings:** Different booking windows for different locations
2. **Per-Provider Settings:** Custom windows for individual providers
3. **Service-Type Settings:** Different rules for different types of appointments
4. **Time-Based Rules:** Different windows for weekdays vs. weekends
5. **Seasonal Adjustments:** Automatically adjust based on business seasons
6. **Cancellation Window:** Configurable minimum notice for cancellations

---

## 📚 Related Documentation

- [User Guide](./USER_GUIDE.md) - How to use the settings page
- [Configuration Guide](./CONFIGURATION.md) - Environment variables
- [Developer Guide](./DEVELOPER_GUIDE.md) - Technical architecture
- [API Documentation](./archive/API_DOCS.md) - Complete API reference

---

**Last Updated:** December 30, 2025  
**Version:** 1.0.0  
**Status:** ✅ Production Ready

