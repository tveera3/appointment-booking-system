# 📚 Documentation Index

Welcome to the Appointment Booking System documentation!

---

## 📖 Main Documentation

### For Users
- **[User Guide](./USER_GUIDE.md)** - Complete guide for all user types (customers, providers, managers, admins)
  - Login and account management
  - Booking appointments
  - Managing schedules
  - Approval workflows
  - User management

### For Developers
- **[Developer Guide](./DEVELOPER_GUIDE.md)** - Technical documentation for developers
  - Architecture overview
  - API reference
  - Database schema
  - Development workflow
  - Testing procedures
  - Deployment guide

### Configuration & Setup
- **[Configuration Guide](./CONFIGURATION.md)** - Environment variables and settings
  - Database configuration
  - Scheduler settings
  - Email configuration
  - Security settings

- **[Booking Window Configuration](./BOOKING_WINDOW_CONFIGURATION.md)** - Configurable booking constraints
  - Maximum booking days ahead
  - Minimum booking hours ahead
  - Auto-confirmation timing
  - Reminder notifications
  - UI-based configuration for managers/admins

- **[Hierarchical Settings](./HIERARCHICAL_SETTINGS.md)** - Multi-tenant settings architecture ⭐ NEW
  - Business Owner, Location, and Provider-specific settings
  - Cascading priority system (Provider > Location > Business Owner > Global)
  - Multi-tenant support in single installation
  - Inheritance and override patterns

### Mobile Testing
- **[iOS Testing Guide](./IOS_TESTING_GUIDE.md)** - Test on iPhone and iOS Simulator
  - Prerequisites and setup
  - Physical device testing
  - iOS Simulator usage
  - Troubleshooting

- **[Mobile App Testing](./MOBILE_APP_TESTING.md)** - Complete mobile testing guide
  - iOS and Android testing
  - Expo setup
  - Physical device configuration
  - Emulator/Simulator setup

- **[Mobile Quick Start](./MOBILE_QUICK_START.md)** - 5-minute mobile setup
  - Fastest way to test
  - Essential steps only
  - Quick troubleshooting

---

## 📁 Archive

Historical documentation and implementation notes are available in the [`archive/`](./archive/) folder:

- API Documentation (old versions)
- Architecture evolution notes
- Feature implementation summaries
- Database migration notes
- Troubleshooting fixes
- Workflow automation details

---

## 🔗 Quick Links

### Getting Started
1. [Main README](../README.md) - Project overview and quick start
2. [User Guide](./USER_GUIDE.md) - Learn how to use the system
3. [Configuration Guide](./CONFIGURATION.md) - Set up your environment

### Development
1. [Developer Guide](./DEVELOPER_GUIDE.md) - Start developing
2. [Archive](./archive/) - Historical documentation

### Mobile
1. [Mobile Quick Start](./MOBILE_QUICK_START.md) - Test mobile app in 5 minutes
2. [iOS Testing Guide](./IOS_TESTING_GUIDE.md) - Detailed iOS setup
3. [Mobile App Testing](./MOBILE_APP_TESTING.md) - Complete mobile guide

---

## 📊 Documentation Structure

```
docs/
├── README.md                    # This file - documentation index
├── USER_GUIDE.md               # How to use the system
├── DEVELOPER_GUIDE.md          # Technical documentation
├── CONFIGURATION.md            # Setup and configuration
├── IOS_TESTING_GUIDE.md        # iOS testing
├── MOBILE_APP_TESTING.md       # Mobile testing (iOS & Android)
├── MOBILE_QUICK_START.md       # Quick mobile setup
└── archive/                    # Historical documentation
    ├── API_DOCS.md
    ├── ARCHITECTURE.md
    ├── DEPLOYMENT.md
    └── ... (24 files)
```

---

## 🎯 Common Tasks

### I want to...

**Use the system:**
→ [User Guide](./USER_GUIDE.md)

**Develop new features:**
→ [Developer Guide](./DEVELOPER_GUIDE.md)

**Configure the system:**
→ [Configuration Guide](./CONFIGURATION.md)

**Test on mobile:**
→ [Mobile Quick Start](./MOBILE_QUICK_START.md)

**Understand the architecture:**
→ [Developer Guide - Architecture Section](./DEVELOPER_GUIDE.md#architecture)

**Deploy to production:**
→ [Developer Guide - Deployment Section](./DEVELOPER_GUIDE.md#deployment)

**Fix issues:**
→ [Developer Guide - Troubleshooting Section](./DEVELOPER_GUIDE.md#troubleshooting)

---

## 💡 Tips

- **New to the project?** Start with the main [README](../README.md) and [User Guide](./USER_GUIDE.md)
- **Setting up development?** Follow [Developer Guide](./DEVELOPER_GUIDE.md)
- **Need to configure?** Check [Configuration Guide](./CONFIGURATION.md)
- **Testing mobile?** Use [Mobile Quick Start](./MOBILE_QUICK_START.md) for fastest setup
- **Looking for old docs?** Check the [archive](./archive/) folder

---

**Last Updated:** December 2025
