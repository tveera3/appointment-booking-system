import { config } from 'dotenv';
import { query } from './connection';

// Load environment variables
config();

export const migrateHierarchicalSettings = async () => {
  try {
    console.log('Starting database migration for hierarchical settings...');

    // 1. Add foreign key columns to system_settings
    console.log('1. Adding business_owner_id, location_id, and service_provider_id columns...');
    
    try {
      await query(`
        ALTER TABLE system_settings
        ADD COLUMN business_owner_id CHAR(36) AFTER setting_value,
        ADD COLUMN location_id CHAR(36) AFTER business_owner_id,
        ADD COLUMN service_provider_id CHAR(36) AFTER location_id
      `);
      console.log('   ✅ Columns added.');
    } catch (error: any) {
      if (error.code === 'ER_DUP_FIELDNAME') {
        console.log('   ℹ️  Columns already exist, skipping...');
      } else {
        throw error;
      }
    }

    // 2. Add foreign key constraints
    console.log('2. Adding foreign key constraints...');
    
    try {
      await query(`
        ALTER TABLE system_settings
        ADD CONSTRAINT fk_settings_business_owner 
          FOREIGN KEY (business_owner_id) REFERENCES business_owners(id) ON DELETE CASCADE,
        ADD CONSTRAINT fk_settings_location 
          FOREIGN KEY (location_id) REFERENCES locations(id) ON DELETE CASCADE,
        ADD CONSTRAINT fk_settings_provider 
          FOREIGN KEY (service_provider_id) REFERENCES users(id) ON DELETE CASCADE
      `);
      console.log('   ✅ Foreign key constraints added.');
    } catch (error: any) {
      if (error.code === 'ER_DUP_KEYNAME') {
        console.log('   ℹ️  Foreign key constraints already exist, skipping...');
      } else {
        throw error;
      }
    }

    // 3. Add composite unique index for setting_key + hierarchy
    console.log('3. Adding unique index for hierarchical settings...');
    
    try {
      await query(`
        ALTER TABLE system_settings
        ADD UNIQUE INDEX idx_setting_hierarchy (
          setting_key, 
          business_owner_id, 
          location_id, 
          service_provider_id
        )
      `);
      console.log('   ✅ Unique index added.');
    } catch (error: any) {
      if (error.code === 'ER_DUP_KEYNAME') {
        console.log('   ℹ️  Index already exists, skipping...');
      } else {
        throw error;
      }
    }

    // 4. Drop old unique constraint on setting_key only
    console.log('4. Dropping old unique constraint on setting_key...');
    
    try {
      await query(`
        ALTER TABLE system_settings
        DROP INDEX setting_key
      `);
      console.log('   ✅ Old constraint dropped.');
    } catch (error: any) {
      if (error.code === 'ER_CANT_DROP_FIELD_OR_KEY') {
        console.log('   ℹ️  Old constraint already dropped, skipping...');
      } else {
        console.warn('   ⚠️  Warning dropping old constraint:', error.message);
      }
    }

    // 5. Update existing settings to be global defaults (NULL for all FK columns)
    console.log('5. Setting existing settings as global defaults...');
    await query(`
      UPDATE system_settings 
      SET business_owner_id = NULL, 
          location_id = NULL, 
          service_provider_id = NULL
      WHERE business_owner_id IS NULL 
        AND location_id IS NULL 
        AND service_provider_id IS NULL
    `);
    console.log('   ✅ Existing settings marked as global defaults.');

    console.log('✅ Database migration for hierarchical settings completed successfully!');
  } catch (error: any) {
    console.error('❌ Error during migration:', error);
    throw error;
  }
};

// Run migration if this file is executed directly
if (require.main === module) {
  migrateHierarchicalSettings()
    .then(() => {
      console.log('Migration script completed.');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Migration script failed:', error);
      process.exit(1);
    });
}

