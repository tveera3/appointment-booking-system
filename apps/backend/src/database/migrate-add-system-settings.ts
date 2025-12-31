import { config } from 'dotenv';
import { query } from './connection';

// Load environment variables
config();

export const migrateAddSystemSettings = async () => {
  try {
    console.log('Starting database migration to add system settings...');

    // 1. Create system_settings table
    console.log('1. Creating system_settings table...');
    await query(`
      CREATE TABLE IF NOT EXISTS system_settings (
        id INT PRIMARY KEY AUTO_INCREMENT,
        setting_key VARCHAR(100) UNIQUE NOT NULL,
        setting_value TEXT NOT NULL,
        description TEXT,
        updated_by CHAR(36),
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL,
        INDEX idx_setting_key (setting_key)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('   ✅ system_settings table created.');

    // 2. Insert default settings
    console.log('2. Inserting default settings...');
    
    // Check if settings already exist
    const existingSettings = await query<any[]>(
      'SELECT setting_key FROM system_settings WHERE setting_key = ?',
      ['max_booking_days_ahead']
    );

    if (existingSettings.length === 0) {
      await query(`
        INSERT INTO system_settings (setting_key, setting_value, description)
        VALUES 
          ('max_booking_days_ahead', '90', 'Maximum number of days in advance that appointments can be booked'),
          ('min_booking_hours_ahead', '1', 'Minimum number of hours in advance that appointments must be booked'),
          ('auto_confirm_hours', '1', 'Hours before appointment to auto-confirm if pending'),
          ('reminder_hours', '1', 'Hours before appointment to send reminder notification')
      `);
      console.log('   ✅ Default settings inserted.');
    } else {
      console.log('   ℹ️  Settings already exist, skipping insert.');
    }

    console.log('✅ Database migration completed successfully!');
  } catch (error: any) {
    if (error.code === 'ER_TABLE_EXISTS_ERR') {
      console.warn('⚠️  Migration skipped: Table already exists.');
    } else {
      console.error('❌ Error during migration:', error);
      throw error;
    }
  }
};

// Run migration if this file is executed directly
if (require.main === module) {
  migrateAddSystemSettings()
    .then(() => {
      console.log('Migration script completed.');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Migration script failed:', error);
      process.exit(1);
    });
}

