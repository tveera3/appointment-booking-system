# 🔧 Fixing MySQL Connection Error

## Problem Identified

The error `ECONNREFUSED 127.0.0.1:3306` means **MySQL is not installed or not running** on your system.

---

## Solution: Install MySQL

### Option 1: Install MySQL via Homebrew (Recommended for Mac)

```bash
# 1. Install MySQL
brew install mysql

# 2. Start MySQL service
brew services start mysql

# 3. Secure MySQL installation
mysql_secure_installation
```

During `mysql_secure_installation`:
- Press Enter for root password (no password initially)
- Set a new root password when prompted
- Answer 'Y' to all security questions

### Option 2: Download MySQL Installer

1. Visit: https://dev.mysql.com/downloads/mysql/
2. Download MySQL Community Server for macOS
3. Install the DMG package
4. Start MySQL from System Preferences

---

## Quick Setup After Installing MySQL

### 1. Verify MySQL is Running

```bash
# Check if MySQL is running
brew services list | grep mysql
# Should show: mysql started

# Or check the process
ps aux | grep mysql
```

### 2. Test MySQL Connection

```bash
# Login to MySQL (you'll be prompted for password)
mysql -u root -p

# Once logged in, you should see:
# mysql>

# Create the database
CREATE DATABASE appointment_booking;

# Verify it was created
SHOW DATABASES;

# Exit MySQL
exit
```

### 3. Update Your .env File

Edit `apps/backend/.env` with your MySQL password:

```bash
cd /Users/tamilselvan.veeramani/Git_code_base/appointment-booking-system/apps/backend
nano .env
```

Change this line:
```
DB_PASSWORD=your_password
```

To your actual MySQL root password:
```
DB_PASSWORD=your_actual_mysql_password
```

Also update the JWT secret:
```
JWT_SECRET=your_secure_random_string_min_32_characters_here
```

### 4. Run Migrations

```bash
cd /Users/tamilselvan.veeramani/Git_code_base/appointment-booking-system/apps/backend

# Run database migrations
npm run db:migrate

# Seed test data
npm run db:seed
```

### 5. Start the Application

```bash
# Start backend (from apps/backend)
npm run dev

# In another terminal, start web app
cd /Users/tamilselvan.veeramani/Git_code_base/appointment-booking-system
npm run web
```

---

## Alternative: Use Docker (No MySQL Installation Required)

If you prefer not to install MySQL directly, you can use Docker:

### 1. Install Docker Desktop

Download from: https://www.docker.com/products/docker-desktop

### 2. Run MySQL in Docker

```bash
# Start MySQL container
docker run -d \
  --name appointment-mysql \
  -e MYSQL_ROOT_PASSWORD=password123 \
  -e MYSQL_DATABASE=appointment_booking \
  -p 3306:3306 \
  mysql:8.0

# Verify it's running
docker ps
```

### 3. Update .env

```
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=password123
DB_NAME=appointment_booking
```

### 4. Run Migrations

```bash
cd apps/backend
npm run db:migrate
npm run db:seed
```

---

## Troubleshooting

### MySQL Won't Start

```bash
# Stop MySQL
brew services stop mysql

# Check for errors
tail -f /opt/homebrew/var/mysql/*.err

# Restart MySQL
brew services restart mysql
```

### Can't Connect After Installing

```bash
# Check MySQL is listening on port 3306
lsof -i :3306

# If nothing shows, MySQL isn't running
brew services start mysql

# Check status
brew services list
```

### Forgot MySQL Password

```bash
# Stop MySQL
brew services stop mysql

# Start in safe mode
mysqld_safe --skip-grant-tables &

# Login without password
mysql -u root

# Reset password
USE mysql;
ALTER USER 'root'@'localhost' IDENTIFIED BY 'new_password';
FLUSH PRIVILEGES;

# Exit and restart normally
exit
brew services restart mysql
```

### Port 3306 Already in Use

```bash
# Find what's using the port
lsof -i :3306

# Kill the process if needed
kill -9 <PID>

# Or use a different port in .env
DB_PORT=3307
```

---

## Verification Checklist

Before running migrations, verify:

- ✅ MySQL is installed
- ✅ MySQL service is running (`brew services list`)
- ✅ Can connect to MySQL (`mysql -u root -p`)
- ✅ Database exists (`SHOW DATABASES;` in MySQL)
- ✅ `.env` file has correct password
- ✅ `.env` file has JWT_SECRET updated

---

## Quick Installation Script

Copy and paste this entire block:

```bash
#!/bin/bash

echo "🔧 Installing MySQL..."
brew install mysql

echo "🚀 Starting MySQL..."
brew services start mysql

echo "⏳ Waiting for MySQL to start..."
sleep 5

echo "🗄️ Creating database..."
mysql -u root -e "CREATE DATABASE IF NOT EXISTS appointment_booking;"

echo "✅ MySQL setup complete!"
echo ""
echo "Next steps:"
echo "1. Update apps/backend/.env with your MySQL password"
echo "2. Run: cd apps/backend && npm run db:migrate"
echo "3. Run: npm run db:seed"
echo "4. Run: npm run dev"
```

Save this as `setup-mysql.sh`, make it executable, and run:

```bash
chmod +x setup-mysql.sh
./setup-mysql.sh
```

---

## Summary

**Current Error**: MySQL is not running (ECONNREFUSED on port 3306)

**Solution Steps**:
1. Install MySQL: `brew install mysql`
2. Start MySQL: `brew services start mysql`
3. Create database: `mysql -u root -p` → `CREATE DATABASE appointment_booking;`
4. Update `.env` with your password
5. Run migrations: `npm run db:migrate`
6. Seed data: `npm run db:seed`
7. Start app: `npm run dev`

Once MySQL is installed and running, the error will be resolved!

