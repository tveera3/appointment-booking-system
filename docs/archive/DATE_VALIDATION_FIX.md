# Date Validation & Working Hours Enhancement

## ✅ Issues Fixed

### 1. Time Off Date Range Validation
**Problem:** Provider time off could have end_date before start_date (e.g., 1/5/2026 - 12/31/2025)

**Solution:**
- ✅ Added validation in Zod schema to ensure end_date >= start_date
- ✅ Added MySQL CHECK constraint: `CHECK (end_date >= start_date)`
- ✅ Proper error messages when invalid dates are submitted
- ✅ Automatic fixing of any existing invalid records

### 2. Working Hours Enhancement
**Problem:** Working hours only supported day-of-week, no support for date, day, and time together

**Solution:**
- ✅ Added `specific_date` field to support date-specific hours
- ✅ Made `day_of_week` optional (nullable)
- ✅ Added validation: either `day_of_week` OR `specific_date` must be provided
- ✅ Added time validation: `end_time` must be after `start_time`
- ✅ Now supports both recurring weekly hours AND special date hours

---

## 📊 Database Schema Updates

### Time Off Table
```sql
CREATE TABLE time_off (
  id CHAR(36) PRIMARY KEY,
  service_provider_id CHAR(36) NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  reason VARCHAR(255),
  type ENUM('vacation', 'break', 'holiday') NOT NULL,
  CHECK (end_date >= start_date),  -- NEW: Date range validation
  ...
);
```

### Working Hours Table
```sql
CREATE TABLE working_hours (
  id CHAR(36) PRIMARY KEY,
  service_provider_id CHAR(36) NOT NULL,
  day_of_week TINYINT,              -- NOW NULLABLE
  specific_date DATE,                -- NEW: For date-specific hours
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  CHECK (day_of_week IS NOT NULL OR specific_date IS NOT NULL),  -- NEW
  CHECK (end_time > start_time),    -- NEW: Time validation
  ...
);
```

---

## 🔧 Validation Rules

### Time Off Validation
```typescript
{
  startDate: "2025-12-24",  // Must be valid date
  endDate: "2025-12-31",    // Must be >= startDate
  type: "vacation",
  reason: "Holiday break"
}
```

**Error Examples:**
- ❌ `endDate: "2025-12-20"` when `startDate: "2025-12-24"` → "End date must be after or equal to start date"
- ❌ `endDate: "invalid"` → "Invalid end date format"

### Working Hours Validation

#### Option 1: Recurring Weekly Hours
```typescript
{
  dayOfWeek: 1,          // Monday (0=Sunday, 6=Saturday)
  startTime: "09:00",    // Must be HH:MM format
  endTime: "17:00",      // Must be after startTime
  isActive: true
}
```

#### Option 2: Specific Date Hours
```typescript
{
  specificDate: "2025-12-25",  // Christmas day
  startTime: "10:00",          // Special holiday hours
  endTime: "14:00",
  isActive: true
}
```

**Error Examples:**
- ❌ No `dayOfWeek` and no `specificDate` → "Either dayOfWeek or specificDate must be provided"
- ❌ `startTime: "17:00"`, `endTime: "09:00"` → "End time must be after start time"
- ❌ `startTime: "25:00"` → "Invalid time format. Use HH:MM (24-hour format)"

---

## 📝 API Usage Examples

### Creating Time Off (Vacation)
```bash
POST /api/providers/time-off
Content-Type: application/json
Authorization: Bearer <token>

{
  "startDate": "2025-12-24",
  "endDate": "2026-01-02",
  "type": "vacation",
  "reason": "Winter vacation"
}
```

**Response (Success):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-here",
    "startDate": "2025-12-24",
    "endDate": "2026-01-02",
    "type": "vacation",
    "reason": "Winter vacation"
  }
}
```

**Response (Error):**
```json
{
  "success": false,
  "error": "End date must be after or equal to start date"
}
```

### Creating Working Hours

#### Regular Weekly Hours (Monday-Friday)
```bash
POST /api/providers/working-hours
Content-Type: application/json
Authorization: Bearer <token>

[
  {
    "dayOfWeek": 1,
    "startTime": "09:00",
    "endTime": "17:00",
    "isActive": true
  },
  {
    "dayOfWeek": 2,
    "startTime": "09:00",
    "endTime": "17:00",
    "isActive": true
  }
  // ... other days
]
```

#### Special Date Hours (Holiday)
```bash
POST /api/providers/working-hours
Content-Type: application/json
Authorization: Bearer <token>

{
  "specificDate": "2025-12-25",
  "startTime": "10:00",
  "endTime": "14:00",
  "isActive": true
}
```

---

## 🎯 Use Cases

### Use Case 1: Regular Business Hours
**Scenario:** Provider works Monday-Friday, 9 AM - 5 PM

**Solution:**
- Create 5 working_hours records
- Each with `dayOfWeek` (1-5)
- Same `startTime` and `endTime`

### Use Case 2: Holiday Special Hours
**Scenario:** Provider works limited hours on Christmas Day

**Solution:**
- Create working_hours record with `specificDate: "2025-12-25"`
- Set special hours: `startTime: "10:00"`, `endTime: "14:00"`

### Use Case 3: Summer Vacation
**Scenario:** Provider takes 2 weeks off in August

**Solution:**
- Create time_off record
- `startDate: "2025-08-01"`
- `endDate: "2025-08-15"`
- `type: "vacation"`

### Use Case 4: Different Hours on Specific Day
**Scenario:** Provider usually works 9-5, but on a specific Tuesday has different hours

**Solution:**
- Keep regular `dayOfWeek: 2` record (9-5)
- Add `specificDate` record for that specific Tuesday
- System prioritizes specific_date over day_of_week

---

## 🔍 Validation Hierarchy

When checking provider availability:

1. **Check time_off**: Is the date within any time off period?
2. **Check specific_date hours**: Are there custom hours for this specific date?
3. **Check day_of_week hours**: What are the regular hours for this day?
4. **Check appointment conflicts**: Is the time slot already booked?

---

## 🚀 Migration Script

The migration script automatically:
- ✅ Adds `specific_date` column to `working_hours` table
- ✅ Makes `day_of_week` nullable
- ✅ Adds all CHECK constraints
- ✅ Fixes any existing invalid data
- ✅ Adds necessary indexes

**To run:**
```bash
npm run db:migrate:fix-dates --workspace=@appointment/backend
```

---

## 📋 Testing Checklist

### Time Off Validation
- [ ] Cannot create time off with end_date < start_date
- [ ] Can create time off with end_date = start_date (single day)
- [ ] Can create time off with end_date > start_date
- [ ] Proper error message displayed

### Working Hours Validation
- [ ] Can create hours with only day_of_week
- [ ] Can create hours with only specific_date
- [ ] Cannot create hours without both day_of_week and specific_date
- [ ] Cannot create hours with end_time <= start_time
- [ ] Proper error messages displayed

### Appointment Booking
- [ ] Cannot book during time_off periods
- [ ] Can book during regular working hours
- [ ] Can book during specific_date working hours
- [ ] Specific date hours override regular hours

---

## 📖 Frontend Integration

### Display Format Examples

**Time Off:**
```
🏖️ Vacation: Dec 24, 2025 - Jan 2, 2026
   Reason: Winter vacation
```

**Working Hours (Weekly):**
```
📅 Monday: 9:00 AM - 5:00 PM
📅 Tuesday: 9:00 AM - 5:00 PM
📅 Wednesday: 9:00 AM - 5:00 PM
...
```

**Working Hours (Specific Date):**
```
🎄 Dec 25, 2025: 10:00 AM - 2:00 PM (Holiday Hours)
```

---

## ✅ Summary

All date and time validations are now properly enforced at multiple levels:

1. **Zod Schema Validation** (Frontend + Backend)
2. **MySQL CHECK Constraints** (Database)
3. **Business Logic** (Application layer)

This ensures data integrity and prevents invalid date/time combinations from being stored or processed.

---

## 🆘 Troubleshooting

### Issue: Migration fails with "column already exists"
**Solution:** The migration handles this automatically. Check output for "Column already exists, skipping..."

### Issue: Time validation fails
**Solution:** Ensure times are in 24-hour format (HH:MM), e.g., "14:30" not "2:30 PM"

### Issue: Date format errors
**Solution:** Use ISO date format: YYYY-MM-DD, e.g., "2025-12-25"

---

## 📚 Related Files

- `packages/shared/src/validation.ts` - Validation schemas
- `apps/backend/src/database/schema.sql` - Database schema
- `apps/backend/src/database/migrate-fix-dates.ts` - Migration script
- `apps/backend/src/controllers/provider.controller.ts` - API endpoints

