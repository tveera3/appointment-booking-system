# Terminology Update: Provider References

## Summary of Changes

All references to "doctor" and "hair stylist" have been updated to generic "Provider" terminology to make the system more flexible and applicable to any type of service business.

---

## Changes Made

### 1. **Database Schema** (`apps/backend/src/database/schema.sql`)
```sql
-- Before:
type ENUM('doctor', 'hair_stylist', 'other')

-- After:
type ENUM('healthcare', 'wellness', 'other')
```

### 2. **TypeScript Types** (`packages/shared/src/types.ts`)
```typescript
// Before:
type: 'doctor' | 'hair_stylist' | 'other';

// After:
type: 'healthcare' | 'wellness' | 'other';
```

### 3. **Validation Schema** (`packages/shared/src/validation.ts`)
```typescript
// Before:
type: z.enum(['doctor', 'hair_stylist', 'other'])

// After:
type: z.enum(['healthcare', 'wellness', 'other'])
```

### 4. **Seed Data** (`apps/backend/src/database/seed.ts`)
```typescript
// Before:
- Email: doctor@example.com
- Password: doctor123
- Business Type: 'doctor'

// After:
- Email: provider@example.com
- Password: provider123
- Business Type: 'healthcare'
```

### 5. **Frontend Login Pages**
- **Web**: `apps/web/src/pages/LoginPage.tsx`
- **Mobile**: `apps/mobile/src/screens/LoginScreen.tsx`

```typescript
// Before:
"doctor@example.com / doctor123"

// After:
"provider@example.com / provider123"
```

### 6. **Documentation Files**
All `.md` files updated:
- README.md
- QUICKSTART.md
- API_DOCS.md
- SUMMARY.md
- FEATURES.md
- FIXES_APPLIED.md
- MYSQL_SETUP.md
- ARCHITECTURE.md
- ARCHITECTURE_QUICK_REF.md
- setup-mysql.sh

**Changes:**
- `doctor@example.com` → `provider@example.com`
- `doctor123` → `provider123`
- "doctors, hair stylists, etc." → "service providers"
- "doctors or hair stylists" → "service providers"

---

## Business Owner Types

### Old Categories
```
- doctor
- hair_stylist
- other
```

### New Categories
```
- healthcare     (medical, dental, therapy, etc.)
- wellness       (salon, spa, fitness, etc.)
- other          (any other service business)
```

---

## Test Account Updates

### Before:
- Customer: customer@example.com / customer123
- **Doctor: doctor@example.com / doctor123**
- Manager: manager@example.com / manager123
- Admin: admin@example.com / admin123

### After:
- Customer: customer@example.com / customer123
- **Provider: provider@example.com / provider123**
- Manager: manager@example.com / manager123
- Admin: admin@example.com / admin123

---

## Database Migration Required

⚠️ **Important**: If you've already run the migrations, you'll need to:

### Option 1: Fresh Start (Recommended)
```bash
# Drop and recreate database
mysql -u root -p -e "DROP DATABASE IF EXISTS appointment_booking; CREATE DATABASE appointment_booking;"

# Run migrations
cd apps/backend
npm run db:migrate

# Seed with new data
npm run db:seed
```

### Option 2: Update Existing Data
```sql
-- Update business_owners table type enum
ALTER TABLE business_owners 
MODIFY COLUMN type ENUM('healthcare', 'wellness', 'other') NOT NULL;

-- Update existing records
UPDATE business_owners 
SET type = 'healthcare' 
WHERE type = 'doctor';

UPDATE business_owners 
SET type = 'wellness' 
WHERE type = 'hair_stylist';

-- Update seed user email
UPDATE users 
SET email = 'provider@example.com' 
WHERE email = 'doctor@example.com';
```

---

## Benefits of This Change

1. **More Generic**: System is now applicable to any service business
2. **Clearer Categories**: 
   - Healthcare (medical professionals)
   - Wellness (beauty, fitness, spa)
   - Other (anything else)
3. **Professional**: "Provider" is more professional than listing specific professions
4. **Scalable**: Easier to add new service types without code changes
5. **Flexible**: Business owners can be in any service industry

---

## What Remains Unchanged

- Database table names (users, appointments, etc.)
- API endpoints
- Core business logic
- Authentication flow
- Appointment booking process
- All functionality works exactly the same

---

## Files Modified

### Core Code Files (9)
1. `packages/shared/src/types.ts`
2. `packages/shared/src/validation.ts`
3. `apps/backend/src/database/schema.sql`
4. `apps/backend/src/database/seed.ts`
5. `apps/web/src/pages/LoginPage.tsx`
6. `apps/mobile/src/screens/LoginScreen.tsx`

### Documentation Files (10)
7. `README.md`
8. `QUICKSTART.md`
9. `API_DOCS.md`
10. `SUMMARY.md`
11. `FEATURES.md`
12. `FIXES_APPLIED.md`
13. `MYSQL_SETUP.md`
14. `ARCHITECTURE.md`
15. `ARCHITECTURE_QUICK_REF.md`
16. `setup-mysql.sh`

### Total: 16 files updated

---

## Testing Checklist

After making these changes, test:

- ✅ Database migrations run successfully
- ✅ Seed data creates correctly
- ✅ Login with provider@example.com works
- ✅ Business owner creation accepts new types
- ✅ API validation accepts new enum values
- ✅ Frontend displays updated terminology
- ✅ All existing functionality works

---

## Next Steps

1. **If database exists**: Drop and recreate (see Migration section)
2. **Run migrations**: `npm run db:migrate`
3. **Seed data**: `npm run db:seed`
4. **Test login**: Use `provider@example.com / provider123`
5. **Verify**: Check that all features work as expected

---

**Status**: ✅ Complete
**Date**: December 30, 2024
**Impact**: Terminology only - no functional changes

