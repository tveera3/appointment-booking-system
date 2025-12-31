# 📖 User Guide - Appointment Booking System

Complete guide for using the appointment booking system.

---

## 🚪 Getting Started

### Logging In

1. Open http://localhost:5173
2. Enter your email and password
3. Click **"Login"**

**Test Accounts:**
- Customer: `customer@example.com` / `customer123`
- Provider: `provider@example.com` / `provider123`
- Manager: `manager@example.com` / `manager123`
- Admin: `admin@example.com` / `admin123`

---

## 👤 For Customers

### Booking an Appointment

1. Click **"Book Appointment"** in the navigation bar
2. **Step 1:** Select a location
3. **Step 2:** Choose a service provider
4. **Step 3:** Pick a date
5. **Step 4:** Select a time slot (30-minute blocks)
   - Green slots are available
   - Missing slots are already booked
6. **Step 5:** Add optional notes
7. Click **"Confirm Booking"**

**Result:** Appointment created with status "Pending" - waiting for provider approval

### Viewing Your Appointments

1. Click **"My Appointments"** in the navigation
2. Use filters to view:
   - All appointments
   - Pending (awaiting approval)
   - Confirmed
   - Cancelled

### Rescheduling an Appointment

1. Go to **"My Appointments"**
2. Find the appointment you want to reschedule
3. Click the blue **"Reschedule"** button
4. **Select new date** - availability loads automatically
5. **View working hours** (green info box)
6. **Select new time** - restricted to available hours
7. Add reason (optional)
8. Click **"Reschedule"**

**Result:** Old appointment marked "rescheduled", new appointment created

### Notifications

Click the **🔔 bell icon** (top-right) to see:
- Appointment confirmations
- Appointment rejections  
- Reminders (1 hour before)
- Reschedule confirmations

**Badge shows unread count** - Click notification to mark as read

---

## 👨‍⚕️ For Service Providers

### Managing Your Schedule

1. Click **"Schedule"** in the navigation
2. Tab: **"Manage Schedule"**

#### Setting Working Hours

1. Click **"Add Working Hours"**
2. Select **day of week** (Monday-Sunday)
3. Set **start time** and **end time**
4. Click **"Add"**

**Example:** Monday 9:00 AM - 5:00 PM

#### Setting Specific Date Hours

For exceptions (e.g., shorter hours on holidays):

1. Click **"Add Working Hours"**
2. Select **specific date**
3. Set times
4. Click **"Add"**

**Note:** Specific dates override regular day-of-week hours

#### Adding Time Off

1. Tab: **"Time Off"**
2. Click **"Add Time Off"**
3. Select **start and end dates**
4. Choose type: Vacation, Break, or Holiday
5. Add reason (optional)
6. Click **"Add"**

**Result:** No bookings allowed during time-off period

### Managing Appointments

1. Click **"Appointments"** in the navigation

#### Pending Approvals

**Yellow banner** shows: "Pending Approvals (X)"

For each pending appointment:
- Click **green "Approve"** button to confirm
- Click **red "Reject"** button to decline (add reason)

#### Viewing All Appointments

Use filters:
- **All:** Every appointment
- **Pending:** Awaiting your approval
- **Confirmed:** Approved appointments

### Notifications

Your notification bell shows:
- New appointment requests (approval_required)
- Appointment confirmations
- Appointment reminders (1 hour before)
- Reschedule requests

---

## 👔 For Managers

Managers have all Provider features plus:

### Adding Service Providers

1. Click **"Add Provider"** in the navigation
2. Fill in the form:
   - **Required:** Email, First Name, Last Name
   - **Optional:** Phone, Specialty, Bio, Business Owner, Location
3. Click **"Create Service Provider"**

**Success Modal Shows:**
- Generated email
- Temporary password (random, secure)
- **Copy buttons** - Share credentials with new provider

**Important:** Provider should change password on first login

### Managing Users

1. Click **"Users"** in the navigation
2. View all system users in table format

#### Search and Filter

- **Search:** By name or email
- **Filter by Role:** Customer, Provider, Manager, Admin
- **Filter by Status:** Active or Inactive

#### User Actions

For each user:
- **Toggle Status:** Activate/Deactivate (🟢 / 🔴 icons)
- **Edit User:** Click shield icon to change role
- **Delete User:** Remove from system (cannot undo)

#### Statistics

View at top:
- Total Users
- Filtered Results
- Active Count
- Inactive Count

### Rescheduling Appointments

Managers can reschedule **any appointment**:

1. Go to **"Appointments"**
2. Click **"Reschedule"** on any appointment
3. Follow the reschedule workflow

---

## 🔧 For Administrators

Administrators have **full system access**:

### All Manager Features
- Add providers
- Manage users
- View all appointments
- Reschedule any appointment

### Additional Admin Features

#### Change User Roles

1. Go to **"Users"**
2. Click **shield icon** on user
3. Select new role:
   - Customer
   - Service Provider
   - Manager
   - Admin
4. Confirm change

**Note:** Cannot change your own role

#### Business Owner Management

Access via API endpoints (see Developer Guide)

#### System Configuration

Edit environment variables (see Configuration Guide)

---

## 🔔 Notifications System

### Notification Types

| Icon | Type | When |
|------|------|------|
| 🆕 | New Request | Appointment booked (providers/managers) |
| ✅ | Confirmed | Appointment approved |
| ❌ | Declined | Appointment rejected |
| ⏰ | Reminder | 1 hour before appointment |
| 🔄 | Rescheduled | Appointment time changed |
| ⚡ | Auto-confirmed | Automatically approved |

### Managing Notifications

- **Click bell icon** - View unread notifications
- **Click notification** - Mark as read
- **"Mark all as read"** - Clear all notifications
- **Auto-refresh** - Updates every 30 seconds

### Email Notifications

(Future feature - currently in-app only)

---

## 📅 Understanding Appointment Status

| Status | Meaning | Who Can Change |
|--------|---------|----------------|
| **Pending** | Awaiting approval | Provider, Manager, Admin |
| **Confirmed** | Approved and scheduled | Provider (can cancel) |
| **Cancelled** | Rejected or cancelled | Anyone can cancel their appointments |
| **Rescheduled** | Time changed, see new appointment | - |
| **Completed** | Past appointment | System (automatic) |

---

## ⏰ Time Slots Explained

### 30-Minute Blocks

All appointments are **30 minutes long** and start on:
- :00 (on the hour)
- :30 (half past)

**Example:** If working hours are 9:00 AM - 5:00 PM, available slots are:
```
9:00, 9:30, 10:00, 10:30, 11:00, 11:30,
12:00, 12:30, 1:00, 1:30, 2:00, 2:30,
3:00, 3:30, 4:00, 4:30
```

### Why Some Slots Are Missing

Slots won't show if:
- Already booked by another customer
- Outside provider's working hours
- Provider has time-off that day
- Less than 30 minutes remaining before end of working hours

---

## ❓ Common Questions

### Q: Why is my appointment still "Pending"?

**A:** It's awaiting approval from the service provider or manager. You'll receive a notification when it's confirmed.

### Q: Can I book multiple appointments?

**A:** Yes! Book as many as you need with different providers.

### Q: How do I cancel an appointment?

**A:** Go to "My Appointments" and click the red X button. Confirmed appointments may need provider approval to cancel.

### Q: I don't see any time slots available

**A:** This means:
- Provider hasn't set working hours for that day
- All slots are booked
- Provider has time-off that day

Try a different date or provider.

### Q: How do reminders work?

**A:** You'll get an in-app notification 1 hour before your appointment. Check the bell icon!

### Q: What happens if provider doesn't approve my appointment?

**A:** If not approved before the appointment time, it will be **auto-confirmed** (configurable, usually 1 hour before).

### Q: Can I change my password?

**A:** (Future feature) - Currently use the password provided during account creation.

---

## 🎯 Best Practices

### For Customers

1. **Book in advance** - Popular providers fill up quickly
2. **Add notes** - Help providers prepare for your appointment
3. **Check notifications** - Stay updated on confirmations
4. **Reschedule early** - Give providers notice if you need to change

### For Providers

1. **Set accurate working hours** - Prevents invalid bookings
2. **Respond to requests quickly** - Better customer experience
3. **Update time-off promptly** - Keeps schedule accurate
4. **Check pending approvals daily** - Don't keep customers waiting

### For Managers

1. **Review new provider schedules** - Ensure they're set up correctly
2. **Monitor pending appointments** - Help providers if needed
3. **Keep user list clean** - Deactivate former employees
4. **Communicate changes** - Notify team of system updates

---

## 🆘 Troubleshooting

### Problem: Can't log in

- Check email/password are correct
- Ensure Caps Lock is off
- Contact admin if account is deactivated

### Problem: Don't see any providers

- Check location filter
- Contact admin - providers may need to be added

### Problem: Time slots not updating

- Refresh the page (Cmd/Ctrl + R)
- Clear browser cache
- Check internet connection

### Problem: Notifications not appearing

- Check bell icon (may need to click)
- Page auto-refreshes every 30 seconds
- Ensure browser allows notifications

### Problem: Can't reschedule

- Check appointment isn't cancelled or completed
- Ensure you're the customer or a manager
- Verify provider has working hours set for new date

---

## 💡 Tips & Tricks

### Keyboard Shortcuts

(Future feature)

### Mobile App

Use the React Native mobile app for on-the-go access:
- Same features as web app
- Push notifications
- Faster booking experience

### Viewing Multiple Days

Click through dates to see availability across the week

### Filtering Appointments

Use the quick filter buttons to:
- See only what needs attention
- Focus on upcoming appointments
- Review past history

---

## 🎓 Training Resources

### Quick Start Videos

(Future feature)

### Role-Based Tutorials

- **Customer:** 5-minute booking tutorial
- **Provider:** 10-minute setup guide
- **Manager:** 15-minute admin training

### FAQs

See Administrator for full FAQ documentation

---

## 📞 Getting Help

### In-App Support

(Future feature)

### Contact Administrator

If you have issues:
1. Check this guide first
2. Try troubleshooting steps
3. Contact your system administrator

### Report a Bug

Contact your administrator with:
- What you were trying to do
- What happened instead
- Screenshots if possible
- Your role and email

---

## 🎉 You're Ready!

You now know how to:
- ✅ Book and manage appointments
- ✅ Set working hours and time-off
- ✅ Approve appointment requests
- ✅ Use notifications effectively
- ✅ Manage users (if manager/admin)

**Start using the system at:** http://localhost:5173

For technical documentation, see [DEVELOPER_GUIDE.md](./DEVELOPER_GUIDE.md)

