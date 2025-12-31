# NPM Scripts Reference

This document provides a comprehensive reference of all available npm scripts in the monorepo.

## Root Level Scripts

Run these from the project root directory:

### Installation
```bash
# Install all dependencies (root + all workspaces)
npm install

# Clean install (removes node_modules first)
npm run clean && npm install
```

### Development
```bash
# Start backend development server
npm run backend
# → Runs: npm run dev --workspace=@appointment/backend
# → Server: http://localhost:3000

# Start web development server
npm run web
# → Runs: npm run dev --workspace=@appointment/web
# → Server: http://localhost:5173

# Start mobile development server
npm run mobile
# → Runs: npm run start --workspace=@appointment/mobile
# → Follow Expo instructions to open on device/simulator
```

### Building
```bash
# Build shared package
npm run shared
# → Compiles TypeScript to dist/

# Build all workspaces
npm run build
# → Builds shared, backend, and web
```

### Maintenance
```bash
# Remove all node_modules
npm run clean
# → Removes node_modules from all workspaces
```

---

## Backend Scripts

Navigate to backend or use workspace flag:
```bash
cd apps/backend
# or
npm run <script> --workspace=@appointment/backend
```

### Development
```bash
# Start development server with hot reload
npm run dev
# → Uses nodemon and ts-node
# → Watches for file changes
# → Restarts automatically

# Start production server
npm start
# → Runs compiled JavaScript from dist/
# → Requires building first
```

### Building
```bash
# Compile TypeScript to JavaScript
npm run build
# → Output: dist/
# → Includes type definitions
```

### Database
```bash
# Run database migrations
npm run db:migrate
# → Creates all tables from schema.sql
# → Safe to run multiple times

# Seed database with test data
npm run db:seed
# → Creates sample users, locations, etc.
# → Test accounts for all roles
```

### Example Commands
```bash
# Full setup
npm run db:migrate && npm run db:seed && npm run dev

# Production deployment
npm run build && npm start
```

---

## Web Application Scripts

Navigate to web directory or use workspace flag:
```bash
cd apps/web
# or
npm run <script> --workspace=@appointment/web
```

### Development
```bash
# Start development server
npm run dev
# → Hot module replacement enabled
# → Vite dev server on http://localhost:5173
# → Proxy API requests to backend

# Preview production build
npm run preview
# → Serves production build locally
# → For testing before deployment
```

### Building
```bash
# Build for production
npm run build
# → TypeScript compilation check
# → Vite production build
# → Output: dist/
# → Minified and optimized

# Build steps:
# 1. TypeScript type checking (tsc)
# 2. Vite build (bundling, minification)
# 3. Asset optimization
```

### Linting
```bash
# Run ESLint
npm run lint
# → Checks .ts and .tsx files
# → Reports errors and warnings
```

### Example Commands
```bash
# Development with clean slate
rm -rf node_modules dist && npm install && npm run dev

# Production build
npm run build && npm run preview
```

---

## Mobile Application Scripts

Navigate to mobile directory or use workspace flag:
```bash
cd apps/mobile
# or
npm run <script> --workspace=@appointment/mobile
```

### Development
```bash
# Start Expo development server
npm start
# → Opens Expo DevTools in browser
# → Shows QR code for device testing
# → Press 'i' for iOS simulator
# → Press 'a' for Android emulator
# → Press 'w' for web browser

# Start on specific platform
npm run android
# → Opens Android emulator automatically
# → Requires Android Studio setup

npm run ios
# → Opens iOS simulator automatically
# → Requires Xcode (macOS only)

npm run web
# → Opens in web browser
# → For testing React Native Web
```

### Building (Production)
```bash
# Note: Production builds require EAS CLI
npm install -g eas-cli
eas login
eas build:configure

# Build for iOS
eas build --platform ios

# Build for Android
eas build --platform android

# Build standalone APK
expo build:android -t apk
```

---

## Shared Package Scripts

Navigate to shared package:
```bash
cd packages/shared
# or
npm run <script> --workspace=@appointment/shared
```

### Building
```bash
# Compile TypeScript
npm run build
# → Output: dist/
# → Includes .d.ts type definitions
# → Used by backend, web, and mobile

# Watch mode (development)
npm run watch
# → Recompiles on file changes
# → Useful when developing shared code
```

### Usage in Development
```bash
# If editing shared package actively:
cd packages/shared
npm run watch

# In another terminal, run dependent app:
cd apps/backend
npm run dev
```

---

## Workspace-Specific Commands

Run commands in specific workspaces from root:

```bash
# Generic format
npm run <script> --workspace=<workspace-name>

# Examples
npm run dev --workspace=@appointment/backend
npm run build --workspace=@appointment/web
npm start --workspace=@appointment/mobile
```

### Install dependencies in specific workspace
```bash
npm install <package> --workspace=@appointment/backend
npm install axios --workspace=@appointment/web
npm install expo-notifications --workspace=@appointment/mobile
```

---

## Common Development Workflows

### Initial Setup
```bash
# 1. Install all dependencies
npm install

# 2. Setup database
cd apps/backend
cp .env.example .env
# Edit .env with your settings
npm run db:migrate
npm run db:seed

# 3. Start all services
# Terminal 1:
npm run backend

# Terminal 2:
npm run web

# Terminal 3 (optional):
npm run mobile
```

### Daily Development
```bash
# Start everything you need:
npm run backend & npm run web

# Or in separate terminals:
# Terminal 1: npm run backend
# Terminal 2: npm run web
# Terminal 3: npm run mobile (if needed)
```

### After Pulling Changes
```bash
# If package.json changed:
npm install

# If shared package changed:
npm run shared

# If database schema changed:
npm run db:migrate --workspace=@appointment/backend

# Restart your development servers
```

### Before Committing
```bash
# Check TypeScript compilation
cd packages/shared && npm run build
cd apps/backend && npm run build
cd apps/web && npm run build

# Run linter
cd apps/web && npm run lint

# Test the changes work
npm run backend & npm run web
# Manual testing in browser
```

### Clean Slate / Troubleshooting
```bash
# Nuclear option - clean everything
npm run clean
rm -rf node_modules package-lock.json

# Reinstall
npm install

# Rebuild
npm run shared
npm run build
```

---

## Production Deployment Scripts

### Backend Production
```bash
cd apps/backend

# Build
npm run build

# Run with PM2 (process manager)
pm2 start dist/index.js --name appointment-backend

# Or with npm
NODE_ENV=production npm start
```

### Web Production
```bash
cd apps/web

# Build with production env
npm run build

# Output is in dist/
# Deploy dist/ folder to hosting service
```

### Mobile Production
```bash
cd apps/mobile

# Build with EAS
eas build --platform ios --profile production
eas build --platform android --profile production

# Submit to stores
eas submit --platform ios
eas submit --platform android
```

---

## Useful Tips

### Run Multiple Scripts Simultaneously
```bash
# Using &
npm run backend & npm run web

# Using npm-run-all (if installed)
npm-run-all --parallel backend web

# Using tmux (terminal multiplexer)
tmux new-session \; split-window -h \; send-keys 'npm run backend' C-m \; split-window -v \; send-keys 'npm run web' C-m
```

### Debug Mode
```bash
# Backend with debugging
cd apps/backend
node --inspect dist/index.js

# Or with nodemon
nodemon --inspect src/index.ts
```

### Check What's Running
```bash
# Check port usage
lsof -i :3000  # Backend
lsof -i :5173  # Web
lsof -i :19000 # Expo

# Kill process on port
kill -9 $(lsof -t -i:3000)
```

---

## Package.json Script Reference

### Root package.json
```json
{
  "scripts": {
    "install:all": "npm install",
    "backend": "npm run dev --workspace=@appointment/backend",
    "web": "npm run dev --workspace=@appointment/web",
    "mobile": "npm run start --workspace=@appointment/mobile",
    "shared": "npm run build --workspace=@appointment/shared",
    "build": "npm run build --workspaces",
    "clean": "rm -rf node_modules packages/*/node_modules apps/*/node_modules"
  }
}
```

### Backend package.json
```json
{
  "scripts": {
    "dev": "nodemon --watch src --exec ts-node src/index.ts",
    "build": "tsc",
    "start": "node dist/index.js",
    "db:migrate": "ts-node src/database/migrate.ts",
    "db:seed": "ts-node src/database/seed.ts"
  }
}
```

### Web package.json
```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "lint": "eslint src --ext ts,tsx"
  }
}
```

### Mobile package.json
```json
{
  "scripts": {
    "start": "expo start",
    "android": "expo start --android",
    "ios": "expo start --ios",
    "web": "expo start --web"
  }
}
```

### Shared package.json
```json
{
  "scripts": {
    "build": "tsc",
    "watch": "tsc --watch",
    "clean": "rm -rf dist"
  }
}
```

---

## Environment Variables

Scripts that use environment variables:

### Backend
```bash
# Load from .env automatically (dotenv)
npm run dev

# Override for production
NODE_ENV=production npm start
```

### Web
```bash
# Development (.env.development)
npm run dev

# Production (.env.production)
npm run build
```

---

## Troubleshooting Scripts

### TypeScript Errors
```bash
# Check TypeScript in shared
cd packages/shared
npx tsc --noEmit

# Check TypeScript in backend
cd apps/backend
npx tsc --noEmit

# Check TypeScript in web
cd apps/web
npx tsc --noEmit
```

### Dependency Issues
```bash
# Update all dependencies
npm update

# Check for outdated packages
npm outdated

# Audit security
npm audit
npm audit fix
```

### Build Issues
```bash
# Clear caches and rebuild
npm run clean
rm -rf node_modules package-lock.json
npm install
npm run shared
npm run build
```

---

For more information, see:
- README.md - Project overview
- QUICKSTART.md - Setup guide
- DEPLOYMENT.md - Production deployment

