# 🏗️ Hierarchical System Settings

## Overview

The Appointment Booking System now features a **hierarchical settings architecture** that allows different booking constraints for:
- **Business Owners** - Organization-wide settings
- **Locations** - Location-specific settings
- **Service Providers** - Individual provider settings

This multi-tenant architecture enables the system to support multiple businesses, each with their own rules, all within a single installation.

---

## 🎯 Hierarchy Levels

### Priority Order (Most Specific → Most General)

```
Service Provider Settings
    ↓ (if not found)
Location Settings
    ↓ (if not found)
Business Owner Settings
    ↓ (if not found)
Global Default Settings
```

### Example Cascade

```typescript
// Booking Window Resolution Example:

Global Default:     max_booking_days_ahead = 90 days
    ↓
Business Owner A:   max_booking_days_ahead = 60 days  (overrides global)
    ↓
Location A1:        max_booking_days_ahead = 30 days  (overrides business owner)
    ↓
Provider John:      max_booking_days_ahead = 14 days  (overrides location)

// Result: Customers booking with Provider John can book up to 14 days ahead
```

---

## 📊 Database Schema

### Updated `system_settings` Table

```sql
CREATE TABLE system_settings (
  id INT PRIMARY KEY AUTO_INCREMENT,
  setting_key VARCHAR(100) NOT NULL,
  setting_value TEXT NOT NULL,
  description TEXT,
  
  -- Hierarchical foreign keys
  business_owner_id CHAR(36) NULL,
  location_id CHAR(36) NULL,
  service_provider_id CHAR(36) NULL,
  
  updated_by CHAR(36),
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  -- Foreign key constraints
  FOREIGN KEY (business_owner_id) REFERENCES business_owners(id) ON DELETE CASCADE,
  FOREIGN KEY (location_id) REFERENCES locations(id) ON DELETE CASCADE,
  FOREIGN KEY (service_provider_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL,
  
  -- Unique constraint: one setting per key+hierarchy combination
  UNIQUE INDEX idx_setting_hierarchy (
    setting_key, 
    business_owner_id, 
    location_id, 
    service_provider_id
  ),
  
  INDEX idx_setting_key (setting_key)
) ENGINE=InnoDB;
```

### Setting Levels

| Level | business_owner_id | location_id | service_provider_id | Description |
|-------|-------------------|-------------|---------------------|-------------|
| **Global** | NULL | NULL | NULL | System-wide defaults |
| **Business Owner** | SET | NULL | NULL | Organization-specific |
| **Location** | SET | SET | NULL | Location-specific |
| **Provider** | SET | SET | SET | Individual provider |

---

## 🔧 API Endpoints

### 1. Get All Settings (with optional filters)

```http
GET /api/settings
Authorization: Bearer <manager-or-admin-token>
Query Parameters:
  - businessOwnerId (optional)
  - locationId (optional)
  - serviceProviderId (optional)

Response:
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "setting_key": "max_booking_days_ahead",
      "setting_value": "60",
      "description": "Maximum number of days...",
      "business_owner_id": "bo-uuid",
      "location_id": null,
      "service_provider_id": null,
      "business_owner_name": "Medical Center A",
      "location_name": null,
      "provider_name": null,
      "updated_at": "2025-12-30T10:00:00Z"
    },
    ...
  ]
}
```

### 2. Get Specific Setting (with hierarchy resolution)

```http
GET /api/settings/:key
Authorization: Bearer <manager-or-admin-token>
Query Parameters:
  - businessOwnerId (optional)
  - locationId (optional)
  - serviceProviderId (optional)

Response:
{
  "success": true,
  "data": {
    "setting_key": "max_booking_days_ahead",
    "setting_value": "60",
    "description": "Maximum number of days...",
    "level": "business_owner",  // Which level resolved this setting
    "updated_at": "2025-12-30T10:00:00Z"
  }
}
```

### 3. Create or Update Setting

```http
PUT /api/settings/:key
Authorization: Bearer <manager-or-admin-token>
Content-Type: application/json

{
  "value": "60",
  "businessOwnerId": "bo-uuid",     // Optional - omit for global
  "locationId": "loc-uuid",          // Optional - requires businessOwnerId
  "serviceProviderId": "prov-uuid"   // Optional - requires locationId
}

Response:
{
  "success": true,
  "message": "Setting created successfully",
  "data": {
    "key": "max_booking_days_ahead",
    "value": "60",
    "businessOwnerId": "bo-uuid",
    "locationId": null,
    "serviceProviderId": null
  }
}
```

### 4. Delete Setting (Revert to Parent Level)

```http
DELETE /api/settings/:key
Authorization: Bearer <manager-or-admin-token>
Query Parameters:
  - businessOwnerId (required if not global)
  - locationId (optional)
  - serviceProviderId (optional)

Response:
{
  "success": true,
  "message": "Setting deleted successfully. Will inherit from parent level."
}
```

### 5. Get Booking Constraints (Public with hierarchy)

```http
GET /api/settings/booking-constraints
Query Parameters:
  - businessOwnerId (optional)
  - locationId (optional)
  - serviceProviderId (optional)

Response:
{
  "success": true,
  "data": {
    "maxBookingDaysAhead": 60,
    "minBookingHoursAhead": 2,
    "maxDate": "2026-03-01",
    "minDateTime": "2025-12-30T12:00:00Z",
    "appliedLevel": "business_owner"  // Shows which level was used
  }
}
```

---

## 🎨 User Interface

### Settings Page with Scope Selection

The Settings page now includes a **3-level cascade selector**:

1. **Business Owner Dropdown**
   - Lists all business owners
   - "Global (All Businesses)" option for system-wide defaults
   - Required before selecting location

2. **Location Dropdown**
   - Lists locations for selected business owner
   - "All Locations" option
   - Disabled until business owner is selected
   - Required before selecting provider

3. **Provider Dropdown**
   - Lists providers for selected location
   - "All Providers" option
   - Disabled until location is selected

### Current Scope Indicator

Shows exactly what you're configuring:
- "Global Defaults (applies to all)"
- "Business Owner: Medical Center A"
- "Location: Downtown Office"
- "Provider: Dr. John Smith"

### Visual Hierarchy

```
┌─────────────────────────────────────────┐
│  Settings Scope                         │
├─────────────────────────────────────────┤
│  [Business Owner ▼] [Location ▼] [Provider ▼] │
│                                         │
│  Current Scope: Provider: Dr. John Smith│
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│  Booking Window                         │
├─────────────────────────────────────────┤
│  Max Days Ahead: [14] days             │
│  Min Hours Ahead: [2] hours            │
└─────────────────────────────────────────┘
```

---

## 💡 Use Cases

### Use Case 1: Multi-Clinic Medical Group

```typescript
// Global System Defaults
{
  max_booking_days_ahead: 90,
  min_booking_hours_ahead: 1
}

// Medical Center A (Business Owner)
{
  max_booking_days_ahead: 60,    // 2 months for all clinics
  min_booking_hours_ahead: 2     // 2 hours minimum notice
}

// Downtown Clinic (Location under Medical Center A)
{
  max_booking_days_ahead: 30,    // Busier location, shorter window
  min_booking_hours_ahead: 4     // 4 hours notice required
}

// Dr. Smith (Provider at Downtown Clinic)
{
  max_booking_days_ahead: 14,    // Only books 2 weeks ahead
  min_booking_hours_ahead: 24    // Requires 24 hours notice
}
```

### Use Case 2: Salon Chain

```typescript
// Salon Chain (Business Owner)
{
  max_booking_days_ahead: 30,
  min_booking_hours_ahead: 0      // Allow walk-ins
}

// Premium Location
{
  max_booking_days_ahead: 60,     // Premium salon, book further ahead
  min_booking_hours_ahead: 2      // 2 hours notice
}

// Senior Stylist at Premium Location
{
  max_booking_days_ahead: 90,     // In-demand stylist, books 3 months out
  min_booking_hours_ahead: 24     // Requires 24 hours notice
}
```

### Use Case 3: University Booking System

```typescript
// University (Business Owner)
{
  max_booking_days_ahead: 180,    // Semester-based
  min_booking_hours_ahead: 48     // 2 days notice
}

// Computer Lab (Location)
{
  max_booking_days_ahead: 14,     // Rolling 2-week window
  min_booking_hours_ahead: 0      // Allow immediate bookings
}

// Conference Room (Location)
{
  max_booking_days_ahead: 90,     // Plan ahead for meetings
  min_booking_hours_ahead: 24     // 1 day notice
}
```

---

## 🔄 Resolution Logic

### How Settings are Resolved

```typescript
// Pseudo-code for hierarchy resolution

function getBookingConstraints(providerId, locationId, businessOwnerId) {
  // 1. Try provider-specific setting
  setting = findSetting({
    key: 'max_booking_days_ahead',
    service_provider_id: providerId
  });
  if (setting) return setting;
  
  // 2. Try location-specific setting
  setting = findSetting({
    key: 'max_booking_days_ahead',
    location_id: locationId,
    service_provider_id: null
  });
  if (setting) return setting;
  
  // 3. Try business owner-specific setting
  setting = findSetting({
    key: 'max_booking_days_ahead',
    business_owner_id: businessOwnerId,
    location_id: null,
    service_provider_id: null
  });
  if (setting) return setting;
  
  // 4. Fallback to global default
  setting = findSetting({
    key: 'max_booking_days_ahead',
    business_owner_id: null,
    location_id: null,
    service_provider_id: null
  });
  
  return setting || DEFAULT_VALUE;
}
```

### Appointment Booking Flow

```typescript
// In appointment.controller.ts

export const createAppointment = async (req, res) => {
  const { serviceProviderId } = req.body;
  
  // Get provider's hierarchy context
  const provider = await getProviderInfo(serviceProviderId);
  
  // Resolve hierarchical settings
  const maxDaysSetting = await getHierarchicalSetting(
    'max_booking_days_ahead',
    serviceProviderId,
    provider.location_id,
    provider.business_owner_id
  );
  
  const maxDays = parseInt(maxDaysSetting.setting_value);
  
  // Validate appointment date against constraint
  if (appointmentDate > addDays(today, maxDays)) {
    return error(`Cannot book more than ${maxDays} days ahead`);
  }
  
  // ... continue with appointment creation
};
```

---

## 🚀 Migration Guide

### Step 1: Run Migration

```bash
cd apps/backend
npm run db:migrate:hierarchical-settings
```

This will:
- ✅ Add `business_owner_id`, `location_id`, `service_provider_id` columns
- ✅ Add foreign key constraints
- ✅ Create unique composite index
- ✅ Mark existing settings as global defaults (all FKs = NULL)

### Step 2: Restart Backend

```bash
# Kill existing backend
lsof -ti:3000 | xargs kill -9

# Start fresh
npm run backend
```

### Step 3: Configure Settings

1. Log in as **Manager** or **Admin**
2. Navigate to **Settings**
3. Configure **Global Defaults** first (no selections)
4. Then configure **Business Owner** specific settings
5. Then configure **Location** specific settings
6. Finally configure **Provider** specific settings

---

## 🔒 Security & Validation

### Hierarchy Constraints

1. **Location requires Business Owner:**
   ```
   ❌ Cannot set location-specific setting without business owner
   ✅ Must select business owner first
   ```

2. **Provider requires Location (and Business Owner):**
   ```
   ❌ Cannot set provider-specific setting without location
   ✅ Must select business owner and location first
   ```

3. **Global Defaults Cannot be Deleted:**
   ```
   ❌ Cannot delete global settings
   ✅ Can only override with more specific settings
   ```

### Cascade Deletion

When a Business Owner, Location, or Provider is deleted:
- ✅ Their specific settings are automatically deleted (CASCADE)
- ✅ Appointments fall back to parent-level settings
- ✅ No orphaned settings remain in the database

---

## 📊 Benefits

### For System Administrators
- 🎯 Set system-wide defaults once
- 🏢 Allow businesses to customize their rules
- 📍 Enable location-specific policies
- 👤 Support individual provider preferences

### For Business Owners
- 🔧 Control their organization's booking rules
- 📊 Different policies for different locations
- 🎨 Flexibility without affecting other businesses

### For Managers
- ⚙️ Fine-tune settings per location
- 👥 Accommodate provider preferences
- 🔄 Easy to adjust without technical knowledge

### For Providers
- ⏰ Set their own booking windows
- 📅 Control their own availability constraints
- 🎯 Match their working style

---

## 🧪 Testing Scenarios

### Test 1: Global to Provider Override

```bash
1. Set global max_booking_days_ahead = 90
2. Book with any provider → Should allow 90 days ahead

3. Set business owner max_booking_days_ahead = 60
4. Book with provider in that business → Should allow 60 days ahead

5. Set location max_booking_days_ahead = 30
6. Book with provider in that location → Should allow 30 days ahead

7. Set provider max_booking_days_ahead = 14
8. Book with that specific provider → Should allow 14 days ahead
```

### Test 2: Cascade Deletion

```bash
1. Create business owner settings
2. Create location settings under that business owner
3. Delete the business owner
4. Verify location settings are also deleted
5. Verify appointments still work with global defaults
```

### Test 3: Hierarchy Validation

```bash
1. Try to create location setting without business owner
   → Should fail with validation error

2. Try to create provider setting without location
   → Should fail with validation error

3. Try to delete global default
   → Should fail with validation error
```

---

## 📚 Related Documentation

- [Booking Window Configuration](./BOOKING_WINDOW_CONFIGURATION.md) - Original feature documentation
- [Configuration Guide](./CONFIGURATION.md) - Environment variables
- [Developer Guide](./DEVELOPER_GUIDE.md) - Technical architecture
- [User Guide](./USER_GUIDE.md) - How to use settings page

---

**Last Updated:** December 30, 2025  
**Version:** 2.0.0  
**Status:** ✅ Production Ready

