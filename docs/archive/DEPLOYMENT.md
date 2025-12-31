# Deployment Guide

## Prerequisites

- Node.js 18+ installed on server
- MySQL 8.0+ database
- Domain name (optional but recommended)
- SSL certificate (for production)

---

## Backend Deployment

### Option 1: Traditional Server (Ubuntu/Debian)

#### 1. Setup Server
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install MySQL
sudo apt install -y mysql-server
sudo mysql_secure_installation

# Install PM2 (process manager)
sudo npm install -g pm2
```

#### 2. Deploy Application
```bash
# Clone repository
git clone <your-repo-url>
cd appointment-booking-system

# Install dependencies
npm install

# Build shared package
npm run shared

# Setup backend
cd apps/backend
cp .env.example .env
# Edit .env with production values
nano .env

# Run migrations
npm run db:migrate

# Build backend
npm run build

# Start with PM2
pm2 start dist/index.js --name appointment-backend
pm2 save
pm2 startup
```

#### 3. Setup Nginx Reverse Proxy
```bash
sudo apt install -y nginx

# Create Nginx configuration
sudo nano /etc/nginx/sites-available/appointment-api
```

Nginx config:
```nginx
server {
    listen 80;
    server_name api.yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/appointment-api /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

#### 4. Setup SSL (with Let's Encrypt)
```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d api.yourdomain.com
```

### Option 2: Docker Deployment

#### 1. Create Dockerfile for Backend
```dockerfile
FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY packages/shared/package*.json ./packages/shared/
COPY apps/backend/package*.json ./apps/backend/

# Install dependencies
RUN npm install

# Copy source code
COPY . .

# Build shared package
RUN npm run shared

# Build backend
RUN cd apps/backend && npm run build

WORKDIR /app/apps/backend

EXPOSE 3000

CMD ["npm", "start"]
```

#### 2. Create docker-compose.yml
```yaml
version: '3.8'

services:
  mysql:
    image: mysql:8.0
    environment:
      MYSQL_ROOT_PASSWORD: ${DB_PASSWORD}
      MYSQL_DATABASE: appointment_booking
    volumes:
      - mysql_data:/var/lib/mysql
    ports:
      - "3306:3306"

  backend:
    build: .
    ports:
      - "3000:3000"
    environment:
      - DB_HOST=mysql
      - DB_PORT=3306
      - DB_USER=root
      - DB_PASSWORD=${DB_PASSWORD}
      - DB_NAME=appointment_booking
      - JWT_SECRET=${JWT_SECRET}
    depends_on:
      - mysql

volumes:
  mysql_data:
```

#### 3. Deploy with Docker
```bash
docker-compose up -d
```

---

## Web Frontend Deployment

### Option 1: Vercel (Recommended for React)

#### 1. Prepare for Deployment
```bash
cd apps/web

# Create .env.production
echo "VITE_API_URL=https://api.yourdomain.com/api" > .env.production
```

#### 2. Deploy to Vercel
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Follow prompts to configure project
```

### Option 2: Netlify

#### 1. Build Application
```bash
cd apps/web
npm run build
```

#### 2. Deploy
- Go to netlify.com
- Drag and drop the `dist` folder
- Configure environment variables:
  - `VITE_API_URL`: Your API URL

### Option 3: Traditional Server

#### 1. Build Application
```bash
cd apps/web
npm run build
```

#### 2. Setup Nginx
```nginx
server {
    listen 80;
    server_name yourdomain.com;
    root /var/www/appointment-web/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

#### 3. Deploy Files
```bash
sudo mkdir -p /var/www/appointment-web
sudo cp -r dist/* /var/www/appointment-web/dist/
sudo chown -R www-data:www-data /var/www/appointment-web
```

---

## Mobile App Deployment

### iOS Deployment

#### 1. Build for App Store
```bash
cd apps/mobile

# Install EAS CLI
npm install -g eas-cli

# Login to Expo
eas login

# Configure build
eas build:configure

# Build for iOS
eas build --platform ios
```

#### 2. Submit to App Store
```bash
eas submit --platform ios
```

### Android Deployment

#### 1. Build for Google Play
```bash
cd apps/mobile

# Build for Android
eas build --platform android
```

#### 2. Submit to Google Play
```bash
eas submit --platform android
```

### Alternative: Standalone APK
```bash
cd apps/mobile
expo build:android -t apk
```

---

## Environment Variables

### Backend (.env)
```env
# Required
PORT=3000
NODE_ENV=production
DB_HOST=your-db-host
DB_PORT=3306
DB_USER=your-db-user
DB_PASSWORD=your-db-password
DB_NAME=appointment_booking
JWT_SECRET=your-strong-jwt-secret-min-32-chars
JWT_EXPIRES_IN=7d
CORS_ORIGIN=https://yourdomain.com
```

### Web Frontend (.env.production)
```env
VITE_API_URL=https://api.yourdomain.com/api
```

### Mobile (src/lib/api.ts)
Update `API_BASE_URL`:
```typescript
const API_BASE_URL = 'https://api.yourdomain.com/api';
```

---

## Post-Deployment Checklist

### Backend
- [ ] Database is properly configured and secured
- [ ] Environment variables are set correctly
- [ ] SSL certificate is installed
- [ ] Firewall rules are configured
- [ ] PM2 or Docker is monitoring the process
- [ ] Logs are being collected
- [ ] Database backups are configured
- [ ] API is accessible from web/mobile apps

### Web Frontend
- [ ] Environment variables point to production API
- [ ] Build is optimized (minified, compressed)
- [ ] SSL certificate is installed
- [ ] CDN is configured (optional)
- [ ] Error tracking is set up (optional)
- [ ] Analytics is configured (optional)

### Mobile App
- [ ] API URL points to production
- [ ] App icons and splash screens are configured
- [ ] App store listings are complete
- [ ] Privacy policy is available
- [ ] Terms of service are available
- [ ] Push notifications are configured (if needed)

---

## Monitoring & Maintenance

### Backend Monitoring
```bash
# View PM2 logs
pm2 logs appointment-backend

# Monitor processes
pm2 monit

# Restart application
pm2 restart appointment-backend
```

### Database Backups
```bash
# Create backup script
cat > /usr/local/bin/backup-db.sh << 'EOF'
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
mysqldump -u root -p appointment_booking > /backups/appointment_booking_$DATE.sql
find /backups -name "*.sql" -mtime +7 -delete
EOF

chmod +x /usr/local/bin/backup-db.sh

# Schedule daily backups with cron
crontab -e
# Add: 0 2 * * * /usr/local/bin/backup-db.sh
```

### SSL Certificate Renewal
Certbot auto-renews certificates, verify with:
```bash
sudo certbot renew --dry-run
```

---

## Scaling Considerations

### Database
- Enable MySQL query cache
- Add database indexes for frequently queried fields
- Consider read replicas for high traffic
- Use connection pooling (already configured)

### Backend
- Use load balancer (Nginx, HAProxy) for multiple instances
- Enable Redis for session storage
- Implement API caching where appropriate
- Use CDN for static assets

### Frontend
- Enable gzip compression
- Use CDN (Cloudflare, AWS CloudFront)
- Implement service workers for offline support
- Optimize images and assets

---

## Troubleshooting

### Backend Issues
```bash
# Check if service is running
pm2 status

# Check logs
pm2 logs appointment-backend --lines 100

# Check database connection
mysql -h localhost -u root -p appointment_booking
```

### Frontend Issues
- Clear browser cache
- Check browser console for errors
- Verify API URL in network tab
- Check CORS configuration

### Mobile Issues
- Verify API URL in app code
- Check network connectivity
- Clear app cache and data
- Rebuild app if needed

---

## Security Best Practices

1. **Never commit sensitive data** (.env files)
2. **Use strong JWT secrets** (minimum 32 characters)
3. **Enable HTTPS** for all production deployments
4. **Regular security updates** for dependencies
5. **Database user permissions** - use dedicated user with limited permissions
6. **Rate limiting** - already configured in backend
7. **Input validation** - already implemented with Zod
8. **SQL injection prevention** - using parameterized queries
9. **XSS prevention** - React/React Native provide built-in protection
10. **Regular backups** - configure automated database backups

---

For additional help, refer to:
- Backend: Express.js, MySQL documentation
- Web: React, Vite documentation
- Mobile: React Native, Expo documentation

