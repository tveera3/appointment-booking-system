# 🚀 Quick Test: Approval Workflow

## ⚡ 3-Minute Test

### Step 1: Login as Customer (30 seconds)
```
URL: http://localhost:5173
Email: customer@example.com
Password: customer123
```

**Action**: Click **"Book Appointment"** → Select provider → Choose date/time → Submit

### Step 2: Logout & Login as Provider (30 seconds)
```
Click Logout → Login again
Email: provider@example.com
Password: provider123
```

**Look for**:
- 🔔 **Red badge** on notification bell (top-right)
- Click bell → See "New Appointment Request"

### Step 3: View & Approve Appointment (30 seconds)
```
Click "Appointments" in navbar
```

**Look for**:
- 🟨 **Yellow banner** at top: "Pending Approvals (1)"
- Appointment card with **Green "Approve"** and **Red "Reject"** buttons

**Action**: Click **"Approve"** → Confirm

### Step 4: Verify (30 seconds)
- ✅ Appointment status changes to **"confirmed"**
- ✅ Yellow banner disappears
- ✅ Notification bell updates

---

## 🎯 What You Should See

### 1. Notification Bell
```
Before: 🔔 [1]  ← Red badge with count
After:  🔔      ← Badge gone after reading
```

### 2. Pending Banner
```
┌─────────────────────────────────────────┐
│ 📅 Pending Approvals (1)                │
│ You have 1 appointment waiting...       │
│ [View Pending Appointments]             │
└─────────────────────────────────────────┘
```

### 3. Appointment Card (Pending)
```
┌─────────────────────────────────────────┐
│ [pending]                               │
│ 📅 December 31, 2025                    │
│ 🕐 09:00 - 10:00                        │
│ 👤 Customer Name                        │
│                                         │
│         [✓ Approve]  [✗ Reject]         │
└─────────────────────────────────────────┘
```

### 4. Appointment Card (After Approval)
```
┌─────────────────────────────────────────┐
│ [confirmed]                             │
│ 📅 December 31, 2025                    │
│ 🕐 09:00 - 10:00                        │
│ 👤 Customer Name                        │
└─────────────────────────────────────────┘
```

---

## 🐛 Troubleshooting

### Issue: No notification bell visible
**Fix**: Hard refresh browser (Cmd+Shift+R or Ctrl+Shift+R)

### Issue: No pending banner showing
**Check**: Are you logged in as provider/manager?
**Check**: Are there any pending appointments?

### Issue: Approve button not working
**Check**: Browser console for errors (F12)
**Check**: Backend is running on port 3000

### Issue: No notifications in database
**Check Backend Logs**:
```bash
# Should see:
✓ Notification sent to user [id]: New Appointment Request
```

**Check Database**:
```sql
SELECT * FROM notifications ORDER BY created_at DESC LIMIT 5;
```

---

## 📊 Backend Status Check

### Check if Services are Running
```bash
# Backend (port 3000)
curl http://localhost:3000/health

# Web App (port 5173)
curl http://localhost:5173/

# Expected: Both should respond
```

### Check Scheduler Logs
```bash
# Look for in backend terminal:
[Scheduler] Running scheduled tasks at [timestamp]
[Scheduler] Task summary: { autoConfirmed: X, remindersSent: Y, approvalsNotified: Z }
```

---

## 🔄 Reset Test Data

If you need to test again:

```sql
-- Delete all appointments
DELETE FROM appointments;

-- Delete all notifications
DELETE FROM notifications;

-- Restart from Step 1
```

---

## ✅ Success Indicators

- [x] Notification bell shows unread count
- [x] Clicking bell shows notification dropdown
- [x] Yellow pending banner displays
- [x] Approve button changes status to confirmed
- [x] Reject button prompts for reason and cancels
- [x] Backend logs show "✓ Notification sent"
- [x] Scheduler runs every 5 minutes

---

## 🎓 Test Accounts

| Role | Email | Password |
|------|-------|----------|
| Customer | customer@example.com | customer123 |
| Provider | provider@example.com | provider123 |
| Manager | manager@example.com | manager123 |
| Admin | admin@example.com | admin123 |

---

## 📞 Need Help?

1. Check backend terminal for errors
2. Check browser console (F12) for errors
3. Verify both services are running
4. Review [APPROVAL_WORKFLOW.md](./APPROVAL_WORKFLOW.md) for details

---

## 🎉 You're Done!

If you see the notification bell, pending banner, and approve/reject buttons working - **the approval workflow is fully functional!** 🎊

