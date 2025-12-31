# 📱 Mobile App - Quick Start (5 Minutes)

## 🚀 Fastest Way to Test

### Step 1: Install Expo Go on Your Phone

- **iPhone:** [App Store - Expo Go](https://apps.apple.com/app/expo-go/id982107779)
- **Android:** [Play Store - Expo Go](https://play.google.com/store/apps/details?id=host.exp.exponent)

### Step 2: Start Backend (Terminal 1)

```bash
cd /Users/tamilselvan.veeramani/Git_code_base/appointment-booking-system
npm run backend
```

✅ **Wait for:** `Server running on port 3000`

### Step 3: Start Mobile App (Terminal 2)

```bash
cd /Users/tamilselvan.veeramani/Git_code_base/appointment-booking-system
npm run mobile
```

✅ **Wait for:** QR code to appear

### Step 4: Scan QR Code

- **iPhone:** Open Camera app → Point at QR code → Tap notification
- **Android:** Open Expo Go app → Tap "Scan QR Code"

### Step 5: Login & Test! 🎉

```
Email: customer@example.com
Password: customer123
```

---

## ⚠️ Important for Physical Devices

If you're testing on a **physical device** (not simulator), you need to update the API URL:

### Find Your Computer's IP Address

**Mac:**
```bash
ifconfig | grep "inet " | grep -v 127.0.0.1
# Look for something like: 192.168.1.100
```

**Windows:**
```bash
ipconfig
# Look for IPv4 Address
```

### Update API Configuration

Edit file: `apps/mobile/src/lib/api.ts`

Change line ~22 from:
```typescript
return 'http://localhost:3000/api';
```

To (replace with YOUR IP):
```typescript
return 'http://192.168.1.100:3000/api';
```

Save and restart mobile app (`Ctrl+C` then `npm run mobile` again).

---

## 🔧 Alternative: Use Simulator/Emulator

### iOS Simulator (Mac Only)

```bash
# Terminal 2 (instead of npm run mobile)
cd apps/mobile
npm run ios
```

### Android Emulator

```bash
# First, open Android Studio and start an emulator
# Then in Terminal 2:
cd apps/mobile
npm run android
```

---

## 🐛 Troubleshooting

**"Network request failed"**
- ✅ Backend running? Check Terminal 1
- ✅ Same WiFi? Phone and computer on same network
- ✅ IP Address? Update api.ts for physical devices

**"Unable to resolve module"**
```bash
cd apps/mobile
npm install
npm start
```

**Can't scan QR code**
- ✅ Phone and computer on same WiFi
- ✅ Try typing URL manually in Expo Go app
- ✅ Check firewall settings

---

## 📖 Full Documentation

See `MOBILE_APP_TESTING.md` for complete guide with screenshots and advanced topics.

---

**That's it! Happy testing! 🚀**

