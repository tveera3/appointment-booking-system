#!/bin/bash

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${BLUE}╔════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║  MySQL Setup for Appointment System       ║${NC}"
echo -e "${BLUE}╔════════════════════════════════════════════╗${NC}"
echo ""

# Check if MySQL is already installed
if command -v mysql &> /dev/null; then
    echo -e "${GREEN}✓ MySQL is already installed${NC}"
else
    echo -e "${YELLOW}⚠ MySQL not found. Installing...${NC}"
    brew install mysql
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✓ MySQL installed successfully${NC}"
    else
        echo -e "${RED}✗ Failed to install MySQL${NC}"
        exit 1
    fi
fi

# Start MySQL service
echo -e "${BLUE}🚀 Starting MySQL service...${NC}"
brew services start mysql

# Wait for MySQL to start
echo -e "${BLUE}⏳ Waiting for MySQL to start...${NC}"
sleep 5

# Check if MySQL is running
if lsof -i :3306 &> /dev/null; then
    echo -e "${GREEN}✓ MySQL is running on port 3306${NC}"
else
    echo -e "${RED}✗ MySQL failed to start${NC}"
    echo -e "${YELLOW}Try manually: brew services start mysql${NC}"
    exit 1
fi

# Create database
echo -e "${BLUE}🗄️  Creating database...${NC}"
mysql -u root -e "CREATE DATABASE IF NOT EXISTS appointment_booking;" 2>/dev/null

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Database 'appointment_booking' created${NC}"
else
    echo -e "${YELLOW}⚠ Database might already exist or need password${NC}"
    echo -e "${YELLOW}Try manually: mysql -u root -p${NC}"
    echo -e "${YELLOW}Then run: CREATE DATABASE appointment_booking;${NC}"
fi

echo ""
echo -e "${GREEN}╔════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║  MySQL Setup Complete!                     ║${NC}"
echo -e "${GREEN}╚════════════════════════════════════════════╝${NC}"
echo ""
echo -e "${BLUE}📝 Next Steps:${NC}"
echo ""
echo -e "1. ${YELLOW}Update your .env file:${NC}"
echo -e "   cd apps/backend"
echo -e "   nano .env"
echo -e "   (Update DB_PASSWORD and JWT_SECRET)"
echo ""
echo -e "2. ${YELLOW}Run database migrations:${NC}"
echo -e "   npm run db:migrate"
echo ""
echo -e "3. ${YELLOW}Seed test data:${NC}"
echo -e "   npm run db:seed"
echo ""
echo -e "4. ${YELLOW}Start the backend:${NC}"
echo -e "   npm run dev"
echo ""
echo -e "${BLUE}🔐 Test Accounts (after seeding):${NC}"
echo -e "   Customer: customer@example.com / customer123"
echo -e "   Provider:  provider@example.com / provider123"
echo -e "   Manager:  manager@example.com / manager123"
echo -e "   Admin:    admin@example.com / admin123"
echo ""
echo -e "${GREEN}Happy coding! 🚀${NC}"

