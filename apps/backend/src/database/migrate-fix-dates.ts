import { getConnection } from './connection';
import * as dotenv from 'dotenv';

dotenv.config();

async function migrateFixDates() {
  const connection = await getConnection();
  
  try {
    console.log('Starting database migration to fix date validations...');
    
    // 1. Add specific_date column to working_hours if it doesn't exist
    console.log('1. Adding specific_date column to working_hours...');
    try {
      await connection.execute(`
        ALTER TABLE working_hours 
        ADD COLUMN specific_date DATE AFTER day_of_week
      `);
      console.log('   Column added successfully.');
    } catch (e: any) {
      if (e.code === 'ER_DUP_FIELDNAME') {
        console.log('   Column already exists, skipping...');
      } else {
        throw e;
      }
    }
    
    // 2. Make day_of_week nullable
    console.log('2. Making day_of_week nullable...');
    await connection.execute(`
      ALTER TABLE working_hours 
      MODIFY COLUMN day_of_week TINYINT CHECK (day_of_week BETWEEN 0 AND 6)
    `);
    
    // 3. Add CHECK constraint for working_hours (day_of_week OR specific_date must exist)
    console.log('3. Adding CHECK constraint for working_hours...');
    try {
      await connection.execute(`
        ALTER TABLE working_hours 
        DROP CONSTRAINT IF EXISTS chk_day_or_date
      `);
    } catch (e) {
      // Constraint might not exist, ignore
    }
    
    await connection.execute(`
      ALTER TABLE working_hours 
      ADD CONSTRAINT chk_day_or_date CHECK (day_of_week IS NOT NULL OR specific_date IS NOT NULL)
    `);
    
    // 4. Add CHECK constraint for time validation
    console.log('4. Adding time validation constraint...');
    try {
      await connection.execute(`
        ALTER TABLE working_hours 
        DROP CONSTRAINT IF EXISTS chk_time_range
      `);
    } catch (e) {
      // Constraint might not exist, ignore
    }
    
    await connection.execute(`
      ALTER TABLE working_hours 
      ADD CONSTRAINT chk_time_range CHECK (end_time > start_time)
    `);
    
    // 5. Add CHECK constraint for time_off date range
    console.log('5. Adding date range validation for time_off...');
    try {
      await connection.execute(`
        ALTER TABLE time_off 
        DROP CONSTRAINT IF EXISTS chk_date_range
      `);
    } catch (e) {
      // Constraint might not exist, ignore
    }
    
    await connection.execute(`
      ALTER TABLE time_off 
      ADD CONSTRAINT chk_date_range CHECK (end_date >= start_date)
    `);
    
    // 6. Fix any existing invalid time_off records
    console.log('6. Fixing invalid time_off records...');
    const [invalidRecords] = await connection.execute<any[]>(`
      SELECT id, start_date, end_date 
      FROM time_off 
      WHERE end_date < start_date
    `);
    
    if (invalidRecords.length > 0) {
      console.log(`   Found ${invalidRecords.length} invalid time_off records. Fixing...`);
      for (const record of invalidRecords) {
        // Swap the dates
        await connection.execute(`
          UPDATE time_off 
          SET start_date = ?, end_date = ? 
          WHERE id = ?
        `, [record.end_date, record.start_date, record.id]);
      }
      console.log(`   Fixed ${invalidRecords.length} records.`);
    } else {
      console.log('   No invalid records found.');
    }
    
    // 7. Add index for specific_date
    console.log('7. Adding index for specific_date...');
    try {
      await connection.execute(`
        CREATE INDEX idx_provider_date ON working_hours(service_provider_id, specific_date)
      `);
    } catch (e) {
      // Index might already exist
      console.log('   Index already exists, skipping...');
    }
    
    console.log('\n✅ Database migration completed successfully!');
    console.log('\nUpdates applied:');
    console.log('  - Added specific_date column to working_hours');
    console.log('  - Made day_of_week nullable');
    console.log('  - Added constraint: day_of_week OR specific_date must be set');
    console.log('  - Added constraint: end_time must be after start_time');
    console.log('  - Added constraint: end_date must be >= start_date');
    console.log('  - Fixed any invalid time_off date ranges');
    
  } catch (error) {
    console.error('Error during migration:', error);
    throw error;
  } finally {
    await connection.end();
  }
}

migrateFixDates().catch(console.error);

