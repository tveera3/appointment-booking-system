# 📱 Mobile App Testing Guide

Complete guide to testing the Appointment Booking System mobile app on iOS and Android.

---

## 📋 Table of Contents

1. [Prerequisites](#prerequisites)
2. [Quick Start](#quick-start)
3. [iOS Testing](#ios-testing)
4. [Android Testing](#android-testing)
5. [Physical Device Testing](#physical-device-testing)
6. [Troubleshooting](#troubleshooting)
7. [API Configuration](#api-configuration)

---

## ✅ Prerequisites

### Required Software

1. **Node.js & npm** (already installed ✅)
2. **Expo CLI**
   ```bash
   npm install -g expo-cli
   # or
   npm install -g @expo/cli
   ```

3. **Expo Go App** (on your phone)
   - iOS: [Download from App Store](https://apps.apple.com/app/apple-store/id982107779)
   - Android: [Download from Play Store](https://play.google.com/store/apps/details?id=host.exp.exponent)

### Optional (for simulators/emulators)

4. **iOS Simulator** (Mac only)
   - Install Xcode from Mac App Store
   - Open Xcode → Preferences → Components → Download a simulator

5. **Android Studio** (for Android Emulator)
   - Download from [https://developer.android.com/studio](https://developer.android.com/studio)
   - Install Android SDK and create a virtual device (AVD)

---

## 🚀 Quick Start

### Step 1: Ensure Backend is Running

The mobile app needs the backend API running on your computer.

```bash
# Terminal 1 - Start backend (if not already running)
cd /Users/tamilselvan.veeramani/Git_code_base/appointment-booking-system
npm run backend
```

✅ **Verify:** http://localhost:3000/health should return `{"success":true,"message":"Server is running"}`

### Step 2: Install Mobile App Dependencies

```bash
# Terminal 2 - Install dependencies (first time only)
cd /Users/tamilselvan.veeramani/Git_code_base/appointment-booking-system/apps/mobile
npm install
```

### Step 3: Start the Mobile App

```bash
# Still in apps/mobile directory
npm start
```

This will:
- Start the Expo development server
- Open Expo DevTools in your browser
- Display a QR code in the terminal

---

## 📱 Testing Methods

You have **3 options** to test the mobile app:

### Option 1: Physical Device (Easiest) ⭐ Recommended

1. **Install Expo Go app** on your phone (links above)
2. **Connect to same WiFi** as your computer
3. **Scan QR code** from terminal:
   - iOS: Use Camera app → scan QR code
   - Android: Open Expo Go app → Tap "Scan QR Code"
4. App will load on your phone! 🎉

**Note:** Your phone and computer must be on the **same WiFi network**.

### Option 2: iOS Simulator (Mac only)

```bash
# After starting expo (npm start), press 'i' in terminal
# Or run:
npm run ios
```

This will:
- Open iOS Simulator
- Install and launch the app
- Enable hot reloading

### Option 3: Android Emulator

```bash
# First, start Android emulator from Android Studio
# Then, after starting expo (npm start), press 'a' in terminal
# Or run:
npm run android
```

This will:
- Connect to running Android emulator
- Install and launch the app
- Enable hot reloading

---

## 🍎 iOS Testing (Detailed)

### Using iOS Simulator

#### Step 1: Install Xcode
```bash
# Check if Xcode is installed
xcode-select -p
```

If not installed:
- Download Xcode from Mac App Store (12+ GB, takes time)
- Open Xcode once to complete setup
- Accept license: `sudo xcodebuild -license accept`

#### Step 2: Install iOS Simulator
- Open Xcode
- Go to: Xcode → Preferences → Components
- Download latest iOS Simulator

#### Step 3: Run the App
```bash
cd /Users/tamilselvan.veeramani/Git_code_base/appointment-booking-system/apps/mobile
npm start
# Press 'i' when Expo DevTools opens
```

**Alternative:**
```bash
npm run ios
```

#### Step 4: Test Features
- ✅ Login with test credentials
- ✅ View appointments
- ✅ Book new appointments
- ✅ All features should work!

### iOS Simulator Tips

**Open Simulator Manually:**
```bash
open -a Simulator
```

**Change Device:**
- In Simulator: File → Open Simulator → Choose device

**Reload App:**
- In Simulator: Press `Cmd + R`
- Or shake device (Cmd + Ctrl + Z) → Reload

---

## 🤖 Android Testing (Detailed)

### Using Android Emulator

#### Step 1: Install Android Studio
1. Download from https://developer.android.com/studio
2. Install Android Studio
3. Follow setup wizard

#### Step 2: Create Virtual Device (AVD)
1. Open Android Studio
2. Click: More Actions → Virtual Device Manager
3. Click: Create Device
4. Choose: Pixel 5 or similar
5. Download a system image (e.g., Android 13)
6. Click: Finish

#### Step 3: Start Emulator
In Android Studio:
- Tools → AVD Manager → Click ▶️ (Play icon)

Or from terminal:
```bash
# List available emulators
emulator -list-avds

# Start emulator (replace with your AVD name)
emulator -avd Pixel_5_API_33
```

#### Step 4: Run the App
```bash
cd /Users/tamilselvan.veeramani/Git_code_base/appointment-booking-system/apps/mobile
npm start
# Press 'a' when Expo DevTools opens
```

**Alternative:**
```bash
npm run android
```

#### Step 5: Test Features
- ✅ Login with test credentials
- ✅ View appointments
- ✅ Book new appointments
- ✅ Test all workflows

### Android Emulator Tips

**Reload App:**
- Press `R` twice quickly (RR)
- Or: Cmd/Ctrl + M → Reload

**Access Dev Menu:**
- Press `Cmd + M` (Mac) or `Ctrl + M` (Windows/Linux)

**Check Logs:**
```bash
npx react-native log-android
```

---

## 📲 Physical Device Testing (Recommended)

### Setup for Physical Devices

#### iOS (iPhone/iPad)

1. **Install Expo Go** from App Store
2. **Same WiFi:** Connect phone and computer to same WiFi
3. **Start app:** `npm start` in mobile directory
4. **Scan QR code** with Camera app
5. **App loads!** 🎉

**If Computer Has Multiple Network Interfaces:**
```bash
# Force specific network interface
REACT_NATIVE_PACKAGER_HOSTNAME=192.168.1.100 npm start
```

#### Android

1. **Install Expo Go** from Play Store
2. **Same WiFi:** Connect phone and computer to same WiFi
3. **Start app:** `npm start` in mobile directory
4. **Scan QR code** in Expo Go app
5. **App loads!** 🎉

**If QR Code Doesn't Work:**
- In Expo DevTools, copy the URL (like `exp://192.168.1.100:8081`)
- In Expo Go app, manually enter the URL

### API Configuration for Physical Devices

**Important:** Physical devices can't access `localhost`. You need to use your computer's local IP address.

#### Find Your Computer's IP Address

**Mac/Linux:**
```bash
ifconfig | grep "inet " | grep -v 127.0.0.1
```

**Windows:**
```bash
ipconfig
```

Look for IPv4 Address (usually starts with `192.168.x.x` or `10.0.x.x`)

#### Update API Configuration

Edit: `apps/mobile/src/lib/api.ts`

Change this line (around line 22):
```typescript
return 'http://localhost:3000/api';
```

To:
```typescript
return 'http://192.168.1.100:3000/api'; // Replace with YOUR IP
```

**Example:**
```typescript
if (Platform.OS === 'ios') {
  return 'http://192.168.1.100:3000/api'; // Your Mac's IP
} else {
  return 'http://192.168.1.100:3000/api'; // Same for Android device
}
```

#### Restart Everything

```bash
# Stop the mobile app (Ctrl+C)
# Restart it
npm start
```

---

## 🔧 API Configuration Reference

The API URL configuration is in `apps/mobile/src/lib/api.ts`:

```typescript
const getApiBaseUrl = () => {
  if (__DEV__) {
    if (Platform.OS === 'android') {
      // Android Emulator: use special alias
      return 'http://10.0.2.2:3000/api';
    } else {
      // iOS Simulator: use localhost
      // Physical Device: use your computer's IP
      return 'http://localhost:3000/api';
    }
  }
  return 'https://your-production-api.com/api';
};
```

### Configuration Matrix

| Device Type | Platform | API URL |
|-------------|----------|---------|
| iOS Simulator | iOS | `http://localhost:3000/api` ✅ |
| Android Emulator | Android | `http://10.0.2.2:3000/api` ✅ |
| iPhone (Physical) | iOS | `http://YOUR-IP:3000/api` |
| Android Phone (Physical) | Android | `http://YOUR-IP:3000/api` |

---

## 🧪 Testing Checklist

### Basic Functionality

- [ ] **App Launches** without errors
- [ ] **Login Screen** appears
- [ ] **Login Works** with test credentials
- [ ] **Navigation** between tabs works
- [ ] **Logout** works

### User Flows (Customer)

- [ ] **View Appointments** - See list of appointments
- [ ] **Filter Appointments** - Filter by status
- [ ] **Appointment Details** - View full appointment info
- [ ] **Book Appointment** - Create new appointment
- [ ] **Cancel Appointment** - Cancel pending/confirmed appointment

### User Flows (Provider)

- [ ] **View Appointments** - See assigned appointments
- [ ] **Approve Appointment** - Approve pending requests
- [ ] **Reject Appointment** - Reject with reason
- [ ] **Mark Complete** - Complete confirmed appointments
- [ ] **Manage Schedule** - Set working hours

### User Flows (Manager)

- [ ] **View All Appointments** - See all appointments
- [ ] **Manage Users** - View and manage users
- [ ] **Add Provider** - Create new service provider
- [ ] **Reschedule** - Reschedule appointments

---

## 🐛 Troubleshooting

### Common Issues

#### Issue: "Network request failed"

**Cause:** Backend not running or wrong API URL

**Solution:**
1. Verify backend is running: `curl http://localhost:3000/health`
2. Check API URL in `apps/mobile/src/lib/api.ts`
3. For physical devices, use computer's IP address

#### Issue: "Unable to resolve module"

**Cause:** Dependencies not installed

**Solution:**
```bash
cd apps/mobile
rm -rf node_modules
npm install
npm start
```

#### Issue: "No matching simulator available"

**Cause:** No iOS simulator installed

**Solution:**
1. Open Xcode
2. Xcode → Preferences → Components
3. Download iOS Simulator

#### Issue: Can't connect with physical device

**Cause:** Not on same WiFi or firewall blocking

**Solution:**
1. Verify both devices on same WiFi
2. Check firewall settings
3. Try disabling firewall temporarily
4. Use `REACT_NATIVE_PACKAGER_HOSTNAME` environment variable

#### Issue: "Invariant Violation" or "Element type is invalid"

**Cause:** Module import issue or version mismatch

**Solution:**
```bash
# Clear Metro bundler cache
npm start -- --clear

# Or
expo start -c
```

#### Issue: Android emulator won't start

**Cause:** Virtualization not enabled or insufficient resources

**Solution:**
1. Enable virtualization in BIOS
2. Allocate more RAM to emulator (in AVD Manager)
3. Use a lighter Android version (e.g., Android 10 instead of 13)

### Debug Logs

**View React Native Logs:**
```bash
# iOS
npx react-native log-ios

# Android
npx react-native log-android
```

**View Expo Logs:**
- They appear in the terminal where you ran `npm start`

**Enable Remote Debugging:**
1. Shake device (or Cmd+D in simulator)
2. Select "Debug JS Remotely"
3. Chrome DevTools opens
4. Check Console tab for errors

---

## 🔗 Quick Links

- **Backend API:** http://localhost:3000
- **Web App:** http://localhost:5173
- **Expo DevTools:** Opens automatically when running `npm start`

---

## 📝 Test Credentials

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

## 🎯 Next Steps

After successful mobile app testing:

1. **Build for Production:**
   ```bash
   expo build:android
   expo build:ios
   ```

2. **Submit to App Stores:**
   - iOS: Apple App Store
   - Android: Google Play Store

3. **Update API URL** for production in `api.ts`

---

## 💡 Pro Tips

1. **Hot Reloading:** Code changes update automatically (no restart needed)
2. **Fast Refresh:** Save files and see changes instantly
3. **Expo DevTools:** Browser-based tools for logs, devices, etc.
4. **Console Logs:** Appear in terminal where you ran `npm start`
5. **Network Inspection:** Use React Native Debugger for API calls

---

## 📞 Need Help?

If you encounter issues:

1. Check the troubleshooting section above
2. Review Expo documentation: https://docs.expo.dev
3. Check React Native docs: https://reactnative.dev
4. Clear cache and restart: `npm start -- --clear`

---

**Happy Testing! 🚀📱**

