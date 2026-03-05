const Database = require('better-sqlite3');
const { drizzle } = require('drizzle-orm/better-sqlite3');
const path = require('path');
const fs = require('fs');

// Ensure data directory exists
const dataDir = path.join(__dirname, '../../data'); // Point to app/server/data
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

let dbPath = process.env.DATABASE_PATH;
if (!dbPath) {
  dbPath = path.join(dataDir, 'shikhshapath.db');
} else if (dbPath.startsWith('./data')) {
  // if .env says ./data/shikhshapath.db, resolve it from the server root
  dbPath = path.join(__dirname, '../../', dbPath);
}

// Create database connection
const sqlite = new Database(dbPath);

// Enable WAL mode for better concurrent performance
sqlite.pragma('journal_mode = WAL');

// Create Drizzle ORM instance
const db = drizzle(sqlite, { schema: require('./schema') });

console.log(`SQLite database connected: ${dbPath}`);

module.exports = { db, sqlite };
