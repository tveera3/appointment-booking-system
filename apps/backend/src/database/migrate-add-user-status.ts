import { query } from './connection';

export const migrateAddUserStatus = async () => {
  try {
    console.log('Starting database migration to add user status field...');

    // 1. Add is_active column to users table
    console.log('1. Adding is_active column to users...');
    try {
      await query(`
        ALTER TABLE users
        ADD COLUMN is_active BOOLEAN DEFAULT TRUE
      `);
      console.log('   Column added successfully.');
    } catch (error: any) {
      if (error.code === 'ER_DUP_FIELDNAME') {
        console.warn('   Column already exists, skipping.');
      } else {
        throw error;
      }
    }

    // 2. Set all existing users to active
    console.log('2. Setting all existing users to active...');
    await query(`
      UPDATE users SET is_active = TRUE WHERE is_active IS NULL
    `);
    console.log('   All users set to active.');

    // 3. Add index for better performance
    console.log('3. Adding index for is_active...');
    try {
      await query(`
        ALTER TABLE users
        ADD INDEX idx_is_active (is_active)
      `);
      console.log('   Index added successfully.');
    } catch (error: any) {
      if (error.code === 'ER_DUP_KEYNAME') {
        console.warn('   Index already exists, skipping.');
      } else {
        throw error;
      }
    }

    console.log('✅ Database migration completed successfully!');
    console.log(`
Updates applied:
  - Added is_active column to users table
  - Set all existing users to active
  - Added index for performance
`);
  } catch (error: any) {
    console.error('Error during migration:', error);
    throw error;
  }
};

// Run migration if executed directly
if (require.main === module) {
  migrateAddUserStatus()
    .then(() => {
      console.log('Migration completed successfully!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Migration failed:', error);
      process.exit(1);
    });
}

