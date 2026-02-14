import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { supabase } from '../config/supabase.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

async function migrate() {
  const sql = readFileSync(
    join(__dirname, 'migrations', '001_initial_schema.sql'),
    'utf-8'
  );

  const { error } = await supabase.rpc('exec_sql', { sql_string: sql });

  if (error) {
    console.error('Migration failed:', error.message);
    console.log('\nYou can also run this SQL directly in the Supabase SQL Editor.');
    console.log('Migration file: apps/api/src/db/migrations/001_initial_schema.sql');
    process.exit(1);
  }

  console.log('Migration completed successfully!');
}

migrate();
