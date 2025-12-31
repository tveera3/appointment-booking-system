# 🍎 iOS Testing Guide - Appointment Booking App

Complete guide to install and test the mobile app on iOS devices and simulators.

---

## 📱 Services Status

✅ **Backend API:** Running on port 3000
✅ **Web App:** Running on port 5173
⚠️ **Mobile App:** Setting up...

---

## 🚀 Quick Start - iOS Testing (3 Options)

### Option 1: Physical iPhone (Easiest) ⭐ Recommended

**Prerequisites:**
- iPhone with iOS 13 or later
- Expo Go app installed
- Same WiFi network as your Mac

#### Step 1: Install Expo Go
Download from App Store: https://apps.apple.com/app/expo-go/id982107779

#### Step 2: Find Your Mac's IP Address
```bash
ifconfig | grep "inet " | grep -v 127.0.0.1
# Example output: inet 192.168.1.100
```

#### Step 3: Update API Configuration
Edit: `apps/mobile/src/lib/api.ts`

Change line ~22:
```typescript
// From:
return 'http://localhost:3000/api';

// To (use YOUR Mac's IP):
return 'http://192.168.1.100:3000/api';
```

#### Step 4: Start Mobile App (Workaround for Metro Issue)

**Temporary Workaround:**
```bash
# Terminal 3
cd /Users/tamilselvan.veeramani/Git_code_base/appointment-booking-system/apps/mobile

# Option A: Try with npx
npx expo start --tunnel

# Option B: If Metro issues persist, use web version
# The web app at http://localhost:5173 works perfectly on iPhone Safari!
```

#### Step 5: Connect iPhone
- Open Expo Go app
- Tap "Scan QR Code"
- Scan the QR code from terminal
- App will load on your phone!

---

### Option 2: iOS Simulator (Mac Only)

**Prerequisites:**
- Mac with Xcode installed
- macOS 10.15 or later

#### Step 1: Install Xcode
```bash
# Check if installed
xcode-select -p

# If not installed, download from Mac App Store
# Size: ~12GB, takes 30-60 minutes
```

#### Step 2: Install iOS Simulator
1. Open Xcode
2. Go to: Xcode → Settings → Platforms
3. Download latest iOS Simulator

#### Step 3: Start Simulator
```bash
# Open Simulator app
open -a Simulator

# Or choose specific device
xcrun simctl list devices
open -a Simulator --args -CurrentDeviceUDID <device-id>
```

#### Step 4: Run App on Simulator

**Method A: Using Metro (when fixed)**
```bash
cd /Users/tamilselvan.veeramani/Git_code_base/appointment-booking-system/apps/mobile
npx expo start
# Press 'i' to open iOS simulator
```

**Method B: Direct Install**
```bash
cd apps/mobile
npx expo run:ios
```

---

### Option 3: TestFlight (Production Testing)

For production-ready testing:

```bash
# Build for iOS
cd apps/mobile
eas build --platform ios

# Submit to TestFlight
eas submit --platform ios
```

---

## 🔧 Fixing Metro Bundler Issue

We encountered a Metro bundler compatibility issue. Here are solutions:

### Solution 1: Use Expo Tunnel
```bash
cd apps/mobile
npx expo start --tunnel
```

This bypasses local network issues and creates a public URL.

### Solution 2: Downgrade Metro
```bash
cd apps/mobile
npm install metro@0.76.0 metro-core@0.76.0 --save-dev
npx expo start
```

### Solution 3: Use EAS Build
```bash
# Install EAS CLI
npm install -g eas-cli

# Login to Expo
eas login

# Configure project
eas build:configure

# Build for iOS
eas build --platform ios --profile development
```

### Solution 4: Standalone Mobile Directory

Create a standalone mobile app outside the monorepo:

```bash
# Create new Expo app
npx create-expo-app appointment-mobile-standalone

# Copy source files
cp -r apps/mobile/src appointment-mobile-standalone/
cp apps/mobile/App.tsx appointment-mobile-standalone/
cp apps/mobile/app.json appointment-mobile-standalone/

# Install dependencies
cd appointment-mobile-standalone
npm install

# Start
npx expo start
```

---

## 🌐 Alternative: Use Web App on iPhone

**The Easiest Solution:**

The web app is fully responsive and works perfectly on iPhone Safari!

1. **Open Safari on iPhone**
2. **Navigate to:** `http://YOUR-MAC-IP:5173`
   - Example: `http://192.168.1.100:5173`
3. **Add to Home Screen:**
   - Tap Share button
   - Select "Add to Home Screen"
   - Acts like a native app!

**Benefits:**
- ✅ No Expo Go required
- ✅ No Metro bundler issues
- ✅ Instant updates
- ✅ Full functionality
- ✅ Native-like experience with PWA

---

## 📋 Testing Checklist (iOS)

Once the app loads, test these features:

### Login & Authentication
- [ ] Login screen appears
- [ ] Login with customer credentials
- [ ] Login with provider credentials
- [ ] Logout works
- [ ] Token persists (SecureStore)

### Customer Features
- [ ] View appointments list
- [ ] Filter by status (Pending/Confirmed/etc.)
- [ ] Book new appointment
  - [ ] Select location
  - [ ] Select provider
  - [ ] Choose date
  - [ ] Select time slot (30-min blocks)
  - [ ] Add notes
- [ ] View appointment details
- [ ] Cancel appointment
- [ ] Reschedule appointment
- [ ] Receive notifications

### Provider Features
- [ ] View assigned appointments
- [ ] Approve pending appointments
- [ ] Reject appointments with reason
- [ ] Mark appointments as completed
- [ ] View/edit schedule
- [ ] Set working hours
- [ ] Add time off

### Manager/Admin Features
- [ ] View all appointments
- [ ] Manage users
- [ ] Add new providers
- [ ] Reschedule any appointment
- [ ] View analytics

### UI/UX
- [ ] Navigation works smoothly
- [ ] Tab bar navigation
- [ ] Gestures work (swipe, pull to refresh)
- [ ] Keyboard handling
- [ ] Safe area respected (notch/home indicator)
- [ ] Dark mode support (if implemented)

---

## 🎯 Test Accounts

```
Customer:
Email: customer@example.com
Password: customer123

Provider:
Email: provider@example.com
Password: provider123

Manager:
Email: manager@example.com
Password: manager123

Admin:
Email: admin@example.com
Password: admin123
```

---

## 🐛 Troubleshooting

### Issue: "Network request failed"

**Cause:** Backend not reachable from iPhone

**Solution:**
1. Check backend is running: `curl http://localhost:3000/health`
2. Find Mac's IP: `ifconfig | grep "inet " | grep -v 127.0.0.1`
3. Update `apps/mobile/src/lib/api.ts` with your IP
4. Ensure iPhone and Mac on same WiFi
5. Check firewall: System Settings → Network → Firewall

### Issue: "Metro bundler error"

**Cause:** Monorepo structure causing module resolution issues

**Solutions:**
1. Use tunnel: `npx expo start --tunnel`
2. Use web app on iPhone Safari (recommended)
3. Build standalone app with EAS
4. Create standalone mobile project

### Issue: "Can't connect to Expo"

**Cause:** Network configuration

**Solution:**
```bash
# Try tunnel mode
npx expo start --tunnel

# Or specify host
REACT_NATIVE_PACKAGER_HOSTNAME=192.168.1.100 npx expo start
```

### Issue: "iOS Simulator won't start"

**Cause:** Xcode not properly installed

**Solution:**
```bash
# Accept Xcode license
sudo xcodebuild -license accept

# Install command line tools
xcode-select --install

# Reset simulators
xcrun simctl erase all
```

### Issue: "App crashes on launch"

**Cause:** Version mismatch or cache

**Solution:**
```bash
cd apps/mobile

# Clear caches
rm -rf node_modules .expo
npm install

# Clear Metro cache
npx expo start --clear

# Reset iOS simulator
xcrun simctl erase all
```

---

## 🎨 iOS-Specific Features to Test

### Gestures
- Swipe back to navigate
- Pull to refresh lists
- Long press for context menus

### Notifications
- Local notifications
- Push notifications (if implemented)
- Badge counts

### Permissions
- Location (if used)
- Calendar (if used)
- Notifications

### Safe Areas
- Top notch area
- Bottom home indicator
- Keyboard avoidance

---

## 📊 Performance Testing

### Metrics to Check
- [ ] App launches in < 3 seconds
- [ ] Smooth scrolling (60 FPS)
- [ ] Fast navigation transitions
- [ ] API calls respond quickly
- [ ] Images load progressively

### Tools
```bash
# React DevTools
npx react-devtools

# Performance monitor in Expo
# Shake device → Performance Monitor
```

---

## 🔗 Useful Commands

```bash
# Start with tunnel (bypasses local network issues)
npx expo start --tunnel

# Start on specific port
npx expo start --port 8082

# Clear all caches
npx expo start --clear

# Open iOS simulator
npx expo start --ios

# View logs
npx react-native log-ios

# Debug JS remotely
# Shake device → Debug Remote JS

# Reload app
# Shake device → Reload
# Or: Cmd + R in simulator
```

---

## 📱 iOS Simulator Shortcuts

| Action | Shortcut |
|--------|----------|
| Reload | Cmd + R |
| Dev Menu | Cmd + D |
| Shake Device | Cmd + Ctrl + Z |
| Toggle Keyboard | Cmd + K |
| Home Button | Cmd + Shift + H |
| Lock Screen | Cmd + L |
| Screenshot | Cmd + S |
| Rotate Left | Cmd + ← |
| Rotate Right | Cmd + → |

---

## 🚀 Next Steps

### 1. Immediate Testing (Recommended)
Use the web app on iPhone Safari - it works perfectly!
```
http://YOUR-MAC-IP:5173
```

### 2. Fix Metro Issue
Try the solutions in the "Fixing Metro Bundler Issue" section.

### 3. Production Build
Once testing is complete, build for App Store:
```bash
eas build --platform ios
eas submit --platform ios
```

---

## 💡 Pro Tips

1. **Use Web App First:** The web app (`http://localhost:5173`) works great on iPhone Safari and avoids all Metro issues!

2. **Expo Go Limitations:** Expo Go has some limitations. For production, use a standalone build.

3. **Network Debugging:** If network issues persist, use Charles Proxy or similar to debug API calls.

4. **Fast Refresh:** Make code changes and see them instantly without full reload.

5. **Console Logs:** Use `console.log()` - they appear in the terminal where you ran `expo start`.

6. **Error Overlay:** Shake device or press Cmd+D to see error details.

---

## 📞 Support

If issues persist:

1. Check Expo documentation: https://docs.expo.dev
2. React Native docs: https://reactnative.dev
3. Use web app as fallback (fully functional!)

---

**Happy Testing on iOS! 🍎🚀**

