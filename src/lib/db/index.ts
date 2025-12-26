import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';
import { migrate } from 'drizzle-orm/postgres-js/migrator';
import path from 'path';

// Get connection string from environment variable
const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL environment variable is not set. Please add it to your .env.local file.');
}

// Create postgres connection
// Using max: 1 for serverless environments (Supabase recommended)
const client = postgres(connectionString, { max: 1 });
export const db = drizzle(client, { schema });

// Run migrations (only in server-side code)
if (typeof window === 'undefined') {
  try {
    const migrationsFolder = path.join(process.cwd(), 'drizzle');
    migrate(db, { migrationsFolder }).catch((error) => {
      // Silently fail if migrations already run or folder doesn't exist
      if (process.env.NODE_ENV === 'development') {
        console.warn('Migration warning:', error);
      }
    });
  } catch (error) {
    if (process.env.NODE_ENV === 'development') {
      console.warn('Migration warning:', error);
    }
  }
}
