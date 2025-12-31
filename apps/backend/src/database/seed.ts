import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import pool from './connection';

async function seedDatabase() {
  const connection = await pool.getConnection();
  
  try {
    console.log('Starting database seeding...');
    
    // Create business owner
    const businessOwnerId = uuidv4();
    await connection.query(
      `INSERT INTO businesses (id, name, type, description) VALUES (?, ?, ?, ?)`,
      [businessOwnerId, 'Professional Services Group', 'individual_services', 'Leading service provider']
    );
    
    // Create location
    const locationId = uuidv4();
    await connection.query(
      `INSERT INTO locations (id, name, address, city, state, zip_code, phone, business_owner_id) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [locationId, 'Downtown Service Center', '123 Main St', 'New York', 'NY', '10001', '555-0100', businessOwnerId]
    );
    
    // Create admin user
    const adminPassword = await bcrypt.hash('admin123', 10);
    const adminId = uuidv4();
    await connection.query(
      `INSERT INTO users (id, email, password, first_name, last_name, phone, role) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [adminId, 'admin@example.com', adminPassword, 'Admin', 'User', '555-0001', 'admin']
    );
    
    // Create service provider
    const providerPassword = await bcrypt.hash('provider123', 10);
    const providerId = uuidv4();
    await connection.query(
      `INSERT INTO users (id, email, password, first_name, last_name, phone, role, specialty, business_owner_id, location_id) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [providerId, 'provider@example.com', providerPassword, 'John', 'Smith', '555-0002', 'service_provider', 'General Practice', businessOwnerId, locationId]
    );
    
    // Create working hours for service provider (Monday to Friday, 9 AM - 5 PM)
    for (let day = 1; day <= 5; day++) {
      await connection.query(
        `INSERT INTO working_hours (id, service_provider_id, day_of_week, start_time, end_time, is_active) 
         VALUES (?, ?, ?, ?, ?, ?)`,
        [uuidv4(), providerId, day, '09:00:00', '17:00:00', true]
      );
    }
    
    // Create manager
    const managerPassword = await bcrypt.hash('manager123', 10);
    const managerId = uuidv4();
    await connection.query(
      `INSERT INTO users (id, email, password, first_name, last_name, phone, role, business_owner_id, location_id) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [managerId, 'manager@example.com', managerPassword, 'Jane', 'Doe', '555-0003', 'manager', businessOwnerId, locationId]
    );
    
    // Create customer
    const customerPassword = await bcrypt.hash('customer123', 10);
    const customerId = uuidv4();
    await connection.query(
      `INSERT INTO users (id, email, password, first_name, last_name, phone, role) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [customerId, 'customer@example.com', customerPassword, 'Bob', 'Johnson', '555-0004', 'customer']
    );
    
    // Create provider availability
    await connection.query(
      `INSERT INTO provider_availability (id, service_provider_id, location_id, status) 
       VALUES (?, ?, ?, ?)`,
      [uuidv4(), providerId, locationId, 'available']
    );
    
    console.log('✓ Database seeded successfully!');
    console.log('\nTest accounts created:');
    console.log('Admin: admin@example.com / admin123');
    console.log('Provider: provider@example.com / provider123');
    console.log('Manager: manager@example.com / manager123');
    console.log('Customer: customer@example.com / customer123');
    
  } catch (error) {
    console.error('✗ Database seeding failed:', error);
    throw error;
  } finally {
    connection.release();
    process.exit(0);
  }
}

seedDatabase();

