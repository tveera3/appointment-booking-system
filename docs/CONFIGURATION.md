# ⚙️ Configuration Guide

Complete configuration reference for the appointment booking system.

---

## 📋 Environment Variables

### Backend Configuration

File: `apps/backend/.env`

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_DATABASE=appointment_booking

# JWT Configuration
JWT_SECRET=your_jwt_secret_key_at_least_32_chars
JWT_EXPIRES_IN=7d

# CORS Configuration
CORS_ORIGIN=http://localhost:5173,http://localhost:19006

# Scheduler Configuration (in minutes)
AUTO_CONFIRM_THRESHOLD=60
REMINDER_THRESHOLD=60
SCHEDULER_INTERVAL=5
```

---

## 🔧 Configuration Details

### Server Settings

**PORT** (default: 3000)
- Port for Express server
- Change if 3000 is occupied
- Update frontend API URL if changed

**NODE_ENV** (development | production)
- `development`: Verbose logging, no caching
- `production`: Optimized, security features enabled

### Database Settings

**DB_HOST** (default: localhost)
- MySQL server hostname
- Use IP address or domain for remote databases

**DB_PORT** (default: 3306)
- MySQL port
- Standard port is 3306

**DB_USER**
- MySQL username
- Create dedicated user for security
- Don't use root in production

**DB_PASSWORD**
- MySQL user password
- Use strong password in production
- Keep secret and secure

**DB_DATABASE** (default: appointment_booking)
- Database name
- Must match created database

### Authentication

**JWT_SECRET**
- Secret key for signing JWTs
- **CRITICAL:** Use strong random string
- Minimum 32 characters
- Generate with: `openssl rand -base64 32`
- **Never commit** to version control

**JWT_EXPIRES_IN** (default: 7d)
- Token expiration time
- Formats: `7d`, `24h`, `3600` (seconds)
- Shorter = more secure, more frequent logins
- Recommended: `1h` for production

### CORS Settings

**CORS_ORIGIN**
- Comma-separated list of allowed origins
- Development: `http://localhost:5173,http://localhost:19006`
- Production: `https://yourdomain.com,https://app.yourdomain.com`
- **Never use `*` in production**

### Scheduler Settings

**AUTO_CONFIRM_THRESHOLD** (minutes, default: 60)
- How long before appointment to auto-confirm
- If not approved by this time, automatically approve
- Industry recommendations:
  - Healthcare: 120 (2 hours)
  - Salons: 60 (1 hour)
  - Virtual offices: 30 (30 minutes)

**REMINDER_THRESHOLD** (minutes, default: 60)
- When to send appointment reminders
- Countdown from appointment time
- Industry recommendations:
  - Healthcare: 60 (1 hour)
  - Salons: 30 (30 minutes)
  - Virtual offices: 15 (15 minutes)

**SCHEDULER_INTERVAL** (minutes, default: 5)
- How often scheduler runs background tasks
- Checks for auto-confirmations, reminders, pending approvals
- Lower = more frequent checks, higher server load
- Recommended: 5-10 minutes

---

## 🏭 Industry-Specific Presets

### Healthcare / Medical

```env
AUTO_CONFIRM_THRESHOLD=120    # 2 hours
REMINDER_THRESHOLD=60         # 1 hour
SCHEDULER_INTERVAL=10         # 10 minutes
```

**Reasoning:**
- Longer auto-confirm time for manual approval
- Standard 1-hour reminder
- Less frequent checks acceptable

### Salons / Wellness

```env
AUTO_CONFIRM_THRESHOLD=60     # 1 hour
REMINDER_THRESHOLD=30         # 30 minutes
SCHEDULER_INTERVAL=5          # 5 minutes
```

**Reasoning:**
- Faster turnaround expected
- Shorter reminder for last-minute preparations
- More frequent checks for busy schedules

### Virtual Offices / Coworking

```env
AUTO_CONFIRM_THRESHOLD=30     # 30 minutes
REMINDER_THRESHOLD=15         # 15 minutes
SCHEDULER_INTERVAL=5          # 5 minutes
```

**Reasoning:**
- Very fast booking/confirmation cycle
- Short notice for room preparations
- Frequent checks for real-time availability

### Education / Tutoring

```env
AUTO_CONFIRM_THRESHOLD=180    # 3 hours
REMINDER_THRESHOLD=120        # 2 hours
SCHEDULER_INTERVAL=15         # 15 minutes
```

**Reasoning:**
- Longer lead time for preparation
- Earlier reminders for students
- Less frequent checks acceptable

---

## 🔒 Security Configuration

### Production Security Checklist

- [ ] Strong JWT_SECRET (32+ random characters)
- [ ] CORS_ORIGIN set to specific domains
- [ ] NODE_ENV=production
- [ ] Strong DB_PASSWORD
- [ ] Dedicated database user (not root)
- [ ] SSL/HTTPS enabled
- [ ] Rate limiting configured
- [ ] Helmet.js security headers enabled

### Generating Strong Secrets

```bash
# Generate JWT_SECRET
openssl rand -base64 32

# Generate random password
openssl rand -base64 24

# Alternative with Node
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

### Example Production .env

```env
NODE_ENV=production
PORT=3000

DB_HOST=db.yourcompany.com
DB_PORT=3306
DB_USER=appt_system_user
DB_PASSWORD=3xtr3m3lyStr0ngP@ssw0rd!2024
DB_DATABASE=appointment_booking

JWT_SECRET=Xf7K9$mPqL2nW4vYzR6tJ8hN0bVcD3gE5jM1sA7kQ9pU4wI6oY8
JWT_EXPIRES_IN=1h

CORS_ORIGIN=https://appointments.yourcompany.com,https://mobile.yourcompany.com

AUTO_CONFIRM_THRESHOLD=60
REMINDER_THRESHOLD=60
SCHEDULER_INTERVAL=5
```

---

## 🌐 Frontend Configuration

### Web App (`apps/web/`)

**vite.config.ts**
```typescript
export default defineConfig({
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
});
```

**API Base URL**

File: `apps/web/src/lib/api.ts`

```typescript
// Development
const API_URL = 'http://localhost:3000/api';

// Production
const API_URL = process.env.VITE_API_URL || 'https://api.yourcompany.com/api';
```

### Mobile App (`apps/mobile/`)

**app.json**
```json
{
  "expo": {
    "name": "Appointment Booking",
    "slug": "appointment-booking",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/icon.png",
    "splash": {
      "image": "./assets/splash.png",
      "resizeMode": "contain",
      "backgroundColor": "#ffffff"
    }
  }
}
```

**API Configuration**

File: `apps/mobile/src/lib/api.ts`

```typescript
// Use your backend URL
const API_URL = __DEV__ 
  ? 'http://localhost:3000/api'
  : 'https://api.yourcompany.com/api';
```

---

## 📊 Database Configuration

### Connection Pool Settings

File: `apps/backend/src/database/connection.ts`

```typescript
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  waitForConnections: true,
  connectionLimit: 10,      // Max connections
  queueLimit: 0,            // Unlimited queue
  enableKeepAlive: true,
  keepAliveInitialDelay: 0,
});
```

**Tuning for Load:**

Light usage (< 100 concurrent users):
```typescript
connectionLimit: 10
```

Medium usage (100-1000 users):
```typescript
connectionLimit: 25
```

Heavy usage (1000+ users):
```typescript
connectionLimit: 50
```

### MySQL Configuration

**my.cnf / my.ini**

```ini
[mysqld]
# Connection settings
max_connections = 150
max_connect_errors = 100000

# Buffer pool (set to 70-80% of RAM)
innodb_buffer_pool_size = 1G

# Log settings
log_error = /var/log/mysql/error.log
slow_query_log = 1
slow_query_log_file = /var/log/mysql/slow.log
long_query_time = 2

# Character set
character_set_server = utf8mb4
collation_server = utf8mb4_unicode_ci
```

---

## 🎛️ Runtime Configuration

### Rate Limiting

File: `apps/backend/src/index.ts`

```typescript
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,                  // 100 requests per window
  message: 'Too many requests, please try again later.',
});

app.use('/api/', limiter);
```

**Adjust for traffic:**
- Light: `max: 50`
- Normal: `max: 100`
- Heavy: `max: 200`

### CORS Configuration

```typescript
app.use(cors({
  origin: process.env.CORS_ORIGIN?.split(',') || '*',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
```

### Helmet Security

```typescript
app.use(helmet({
  contentSecurityPolicy: false, // Adjust for your needs
  crossOriginEmbedderPolicy: false,
}));
```

---

## 🔄 Scheduler Configuration

### Task Schedule

The scheduler runs three main tasks:

1. **Auto-Confirmation**
   - Runs every `SCHEDULER_INTERVAL` minutes
   - Checks appointments within `AUTO_CONFIRM_THRESHOLD`
   - Auto-confirms pending appointments

2. **Reminders**
   - Runs every `SCHEDULER_INTERVAL` minutes
   - Sends reminders `REMINDER_THRESHOLD` minutes before
   - One reminder per appointment

3. **Approval Notifications**
   - Runs every `SCHEDULER_INTERVAL` minutes
   - Notifies providers/managers of pending approvals
   - Prevents duplicate notifications

### Customizing Scheduler

File: `apps/backend/src/services/scheduler.ts`

```typescript
// Change cron schedule
cron.schedule('*/5 * * * *', runScheduledTasks);  // Every 5 min
cron.schedule('*/10 * * * *', runScheduledTasks); // Every 10 min
cron.schedule('0 * * * *', runScheduledTasks);    // Every hour
```

**Cron Format:**
```
*    *    *    *    *
│    │    │    │    │
│    │    │    │    └─── Day of week (0-7, both 0 and 7 = Sunday)
│    │    │    └──────── Month (1-12)
│    │    └───────────── Day of month (1-31)
│    └────────────────── Hour (0-23)
└─────────────────────── Minute (0-59)
```

**Examples:**
- `*/5 * * * *` - Every 5 minutes
- `0 */1 * * *` - Every hour at :00
- `0 9-17 * * *` - Every hour from 9am to 5pm
- `0 0 * * *` - Once a day at midnight

---

## 📱 Mobile App Configuration

### Expo Configuration

**Environment-specific configs:**

```javascript
// app.config.js
export default ({ config }) => ({
  ...config,
  extra: {
    apiUrl: process.env.API_URL || 'http://localhost:3000/api',
    environment: process.env.NODE_ENV || 'development',
  },
});
```

**Access in app:**
```typescript
import Constants from 'expo-constants';

const API_URL = Constants.expoConfig.extra.apiUrl;
```

---

## 🚀 Deployment Configuration

### Docker Configuration

**docker-compose.yml**

```yaml
version: '3.8'
services:
  backend:
    build: ./apps/backend
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - DB_HOST=db
    depends_on:
      - db

  db:
    image: mysql:8.0
    environment:
      - MYSQL_DATABASE=appointment_booking
      - MYSQL_ROOT_PASSWORD=secure_password
    volumes:
      - db_data:/var/lib/mysql

  web:
    build: ./apps/web
    ports:
      - "80:80"
    depends_on:
      - backend

volumes:
  db_data:
```

### Nginx Configuration

```nginx
server {
    listen 80;
    server_name appointments.yourcompany.com;

    # Frontend
    location / {
        root /var/www/appointment-booking/web;
        try_files $uri $uri/ /index.html;
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

---

## 🔍 Monitoring Configuration

### Logging

**Winston (Production)**

```typescript
import winston from 'winston';

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' }),
  ],
});
```

**Morgan (Request Logging)**

```typescript
import morgan from 'morgan';

app.use(morgan('combined'));
```

### Health Checks

```typescript
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    uptime: process.uptime(),
    timestamp: Date.now(),
  });
});
```

---

## 📊 Performance Tuning

### Node.js Configuration

**Increase memory limit:**
```bash
NODE_OPTIONS=--max-old-space-size=4096 npm start
```

**Enable clustering:**
```typescript
import cluster from 'cluster';
import os from 'os';

if (cluster.isMaster) {
  const numCPUs = os.cpus().length;
  for (let i = 0; i < numCPUs; i++) {
    cluster.fork();
  }
} else {
  startServer();
}
```

### Database Optimization

**Add indexes:**
```sql
CREATE INDEX idx_appointments_date ON appointments(appointment_date);
CREATE INDEX idx_appointments_provider ON appointments(service_provider_id);
CREATE INDEX idx_notifications_user_read ON notifications(user_id, is_read);
```

---

## ✅ Configuration Checklist

### Development
- [ ] .env file created from .env.example
- [ ] MySQL running and accessible
- [ ] Database created and migrated
- [ ] JWT_SECRET set (can be simple in dev)
- [ ] CORS_ORIGIN includes localhost:5173

### Production
- [ ] Strong JWT_SECRET (32+ chars)
- [ ] Strong database password
- [ ] CORS_ORIGIN set to production domains
- [ ] NODE_ENV=production
- [ ] SSL/HTTPS enabled
- [ ] Database backups configured
- [ ] Logging enabled
- [ ] Monitoring set up
- [ ] Rate limiting configured
- [ ] Health checks working

---

## 📚 Additional Resources

- [README.md](./README.md) - Getting started guide
- [USER_GUIDE.md](./USER_GUIDE.md) - User documentation
- [DEVELOPER_GUIDE.md](./DEVELOPER_GUIDE.md) - Technical documentation

---

## 📞 Support

Configuration issues? Check:
1. Environment variables are set correctly
2. Values match expected formats
3. Services can communicate (network/firewall)
4. Logs for specific errors

**System ready at:**
- Backend: http://localhost:3000
- Frontend: http://localhost:5173

