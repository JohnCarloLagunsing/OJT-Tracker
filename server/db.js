// db.js
import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

// Setup __dirname (not available in ES modules by default)
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Set up the database file path
const dbPath = path.resolve(__dirname, 'ojt_tracker.db');

// Connect to SQLite
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Database connection failed:', err.message);
  } else {
    console.log('✅ Connected to SQLite database.');
  }
});

export default db;
