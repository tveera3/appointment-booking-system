import fs from 'fs';
import path from 'path';
import pool from './connection';

async function runMigration() {
  try {
    console.log('Starting database migration...');
    
    const schemaPath = path.join(__dirname, 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    
    // Split by semicolon and filter out empty statements
    const statements = schema
      .split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0);
    
    const connection = await pool.getConnection();
    
    try {
      for (const statement of statements) {
        await connection.query(statement);
      }
      
      console.log('✓ Database migration completed successfully!');
    } finally {
      connection.release();
    }
    
    process.exit(0);
  } catch (error) {
    console.error('✗ Database migration failed:', error);
    process.exit(1);
  }
}

runMigration();

