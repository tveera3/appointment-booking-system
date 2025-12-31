import { query } from './connection';

/**
 * Migration to:
 * 1. Rename business_owners to businesses
 * 2. Create many-to-many relationship between businesses and locations
 * 3. Create many-to-many relationship for providers across businesses and locations
 */

async function migrateTables() {
  console.log('🔄 Starting business relationships migration...');
  
  try {
    // Step 1: Rename business_owners to businesses
    console.log('📝 Renaming business_owners table to businesses...');
    await query('RENAME TABLE business_owners TO businesses');
    
    // Step 2: Update locations table - remove the foreign key first
    console.log('🔗 Updating locations table...');
    
    // Drop the old foreign key constraint
    try {
      await query('ALTER TABLE locations DROP FOREIGN KEY locations_ibfk_1');
    } catch (err) {
      console.log('Foreign key already removed or does not exist');
    }
    
    // Make business_owner_id nullable (will be deprecated)
    await query('ALTER TABLE locations MODIFY COLUMN business_owner_id CHAR(36) NULL');
    
    // Step 3: Create business_locations junction table (many-to-many)
    console.log('📊 Creating business_locations junction table...');
    await query(`
      CREATE TABLE IF NOT EXISTS business_locations (
        id CHAR(36) PRIMARY KEY,
        business_id CHAR(36) NOT NULL,
        location_id CHAR(36) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (business_id) REFERENCES businesses(id) ON DELETE CASCADE,
        FOREIGN KEY (location_id) REFERENCES locations(id) ON DELETE CASCADE,
        UNIQUE KEY unique_business_location (business_id, location_id),
        INDEX idx_business (business_id),
        INDEX idx_location (location_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    
    // Step 4: Migrate existing location-business relationships to junction table
    console.log('🔄 Migrating existing location-business relationships...');
    await query(`
      INSERT IGNORE INTO business_locations (id, business_id, location_id)
      SELECT UUID(), business_owner_id, id
      FROM locations
      WHERE business_owner_id IS NOT NULL
    `);
    
    // Step 5: Create provider_business_locations junction table (many-to-many)
    console.log('📊 Creating provider_business_locations junction table...');
    await query(`
      CREATE TABLE IF NOT EXISTS provider_business_locations (
        id CHAR(36) PRIMARY KEY,
        provider_id CHAR(36) NOT NULL,
        business_id CHAR(36) NOT NULL,
        location_id CHAR(36) NOT NULL,
        is_primary BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (provider_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (business_id) REFERENCES businesses(id) ON DELETE CASCADE,
        FOREIGN KEY (location_id) REFERENCES locations(id) ON DELETE CASCADE,
        UNIQUE KEY unique_provider_business_location (provider_id, business_id, location_id),
        INDEX idx_provider (provider_id),
        INDEX idx_business (business_id),
        INDEX idx_location (location_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    
    // Step 6: Migrate existing provider assignments
    console.log('🔄 Migrating existing provider assignments...');
    await query(`
      INSERT IGNORE INTO provider_business_locations (id, provider_id, business_id, location_id, is_primary)
      SELECT UUID(), u.id, u.business_owner_id, u.location_id, TRUE
      FROM users u
      WHERE u.role = 'service_provider'
      AND u.business_owner_id IS NOT NULL
      AND u.location_id IS NOT NULL
    `);
    
    // Step 7: Update users table - rename business_owner_id column
    console.log('🔗 Updating users table...');
    
    // Drop foreign keys from users table
    try {
      await query('ALTER TABLE users DROP FOREIGN KEY users_ibfk_1');
    } catch (err) {
      console.log('Foreign key users_ibfk_1 already removed');
    }
    
    try {
      await query('ALTER TABLE users DROP FOREIGN KEY users_ibfk_2');
    } catch (err) {
      console.log('Foreign key users_ibfk_2 already removed');
    }
    
    // Rename business_owner_id to business_id (keep for backward compatibility with managers)
    try {
      await query('ALTER TABLE users CHANGE COLUMN business_owner_id business_id CHAR(36) NULL');
    } catch (err) {
      console.log('Column already renamed or does not exist');
    }
    
    // Re-add foreign keys
    try {
      await query('ALTER TABLE users ADD FOREIGN KEY (business_id) REFERENCES businesses(id) ON DELETE SET NULL');
    } catch (err) {
      console.log('Foreign key for business_id already exists');
    }
    
    try {
      await query('ALTER TABLE users ADD FOREIGN KEY (location_id) REFERENCES locations(id) ON DELETE SET NULL');
    } catch (err) {
      console.log('Foreign key for location_id already exists');
    }
    
    // Step 8: Update system_settings table
    console.log('⚙️ Updating system_settings table...');
    try {
      await query('ALTER TABLE system_settings CHANGE COLUMN business_owner_id business_id CHAR(36) NULL');
    } catch (err) {
      console.log('Column in system_settings already renamed');
    }
    
    try {
      await query('ALTER TABLE system_settings DROP FOREIGN KEY system_settings_ibfk_1');
    } catch (err) {
      console.log('Foreign key already removed');
    }
    
    try {
      await query('ALTER TABLE system_settings ADD FOREIGN KEY (business_id) REFERENCES businesses(id) ON DELETE CASCADE');
    } catch (err) {
      console.log('Foreign key already exists');
    }
    
    console.log('✅ Migration completed successfully!');
    console.log('');
    console.log('📝 Summary:');
    console.log('  - Renamed business_owners → businesses');
    console.log('  - Created business_locations junction table (many-to-many)');
    console.log('  - Created provider_business_locations junction table (many-to-many)');
    console.log('  - Updated all foreign key references');
    console.log('  - Migrated existing relationships');
    
  } catch (error) {
    console.error('❌ Migration failed:', error);
    throw error;
  }
}

// Run migration
migrateTables()
  .then(() => {
    console.log('🎉 Database migration successful!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('💥 Database migration failed:', error);
    process.exit(1);
  });

