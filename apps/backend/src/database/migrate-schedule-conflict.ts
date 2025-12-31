import { config } from 'dotenv';
import { query } from './connection';

// Load environment variables
config();

export const migrateScheduleConflict = async () => {
  try {
    console.log('Starting database migration to add schedule_conflict notification type...');

    // Add 'schedule_conflict' to notifications type enum
    console.log('1. Updating notifications type enum...');
    await query(`
      ALTER TABLE notifications 
      MODIFY COLUMN type ENUM(
        'appointment_reminder', 
        'appointment_confirmed', 
        'appointment_rejected', 
        'approval_required', 
        'vacation_conflict', 
        'schedule_conflict', 
        'reschedule_request', 
        'general'
      ) NOT NULL
    `);
    console.log('   ✅ Notification type enum updated successfully.');

    console.log('✅ Database migration completed successfully!');
  } catch (error: any) {
    if (error.code === 'ER_DUP_FIELDNAME' || error.sqlMessage?.includes('Duplicate')) {
      console.warn(`⚠️  Migration skipped: Changes already exist. ${error.message}`);
    } else {
      console.error('❌ Error during migration:', error);
      throw error;
    }
  }
};

// Run migration if this file is executed directly
if (require.main === module) {
  migrateScheduleConflict()
    .then(() => {
      console.log('Migration script completed.');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Migration script failed:', error);
      process.exit(1);
    });
}

