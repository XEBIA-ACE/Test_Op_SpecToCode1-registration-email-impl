const Database = require('better-sqlite3');
const path = require('path');

let db;

function getDatabase(dbPath) {
  if (!db) {
    const resolvedPath = dbPath || path.join(__dirname, '..', 'data', 'users.db');
    db = new Database(resolvedPath);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
    initializeSchema(db);
  }
  return db;
}

function initializeSchema(database) {
  database.exec(`
    CREATE TABLE IF NOT EXISTS users (
      userID TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL
    )
  `);
  database.exec(`
    CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email ON users(email)
  `);
}

function closeDatabase() {
  if (db) {
    db.close();
    db = null;
  }
}

function createTestDatabase() {
  const testDb = new Database(':memory:');
  testDb.pragma('journal_mode = WAL');
  testDb.pragma('foreign_keys = ON');
  initializeSchema(testDb);
  return testDb;
}

module.exports = { getDatabase, closeDatabase, createTestDatabase };
