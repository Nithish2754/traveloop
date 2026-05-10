const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const isVercel = process.env.VERCEL || process.env.NODE_ENV === 'production';
let dbPath = path.join(__dirname, '../../traveloop.db');

if (isVercel) {
  const tmpPath = path.join('/tmp', 'traveloop.db');
  if (!fs.existsSync(tmpPath)) {
    try {
      fs.copyFileSync(dbPath, tmpPath);
      console.log('📦 Database copied to /tmp');
    } catch (err) {
      console.error('❌ Failed to copy database to /tmp:', err);
    }
  }
  dbPath = tmpPath;
}

const db = new sqlite3.Database(dbPath);

console.log('✅ SQLite connected at:', dbPath);

// Create a query wrapper that mimics the pg pool.query behavior
const query = (text, params = []) => {
  // Convert pg-style placeholders ($1, $2) to sqlite-style (?)
  const sqliteText = text.replace(/\$(\d+)/g, '?');
  
  return new Promise((resolve, reject) => {
    const action = sqliteText.trim().toUpperCase().startsWith('SELECT') ? 'all' : 'run';
    
    if (action === 'all') {
      db.all(sqliteText, params, (err, rows) => {
        if (err) {
          console.error('❌ SQLite Error:', err, 'SQL:', sqliteText);
          reject(err);
        } else {
          resolve({ rows });
        }
      });
    } else {
      db.run(sqliteText, params, function(err) {
        if (err) {
          console.error('❌ SQLite Error:', err, 'SQL:', sqliteText);
          reject(err);
        } else {
          // For INSERT/UPDATE/DELETE, we return rows for compatibility where needed
          // Some routes use RETURNING, which SQLite doesn't support in older versions
          // We'll handle RETURNING separately if needed or use a helper
          resolve({ rows: [], lastID: this.lastID, changes: this.changes });
        }
      });
    }
  });
};

// Handle RETURNING manually for SQLite if possible
// Since many routes rely on RETURNING *, we need a better shim.
const extendedQuery = async (text, params = []) => {
  const isInsert = text.trim().toUpperCase().startsWith('INSERT');
  const isUpdate = text.trim().toUpperCase().startsWith('UPDATE');
  const hasReturning = text.toUpperCase().includes('RETURNING');
  
  const sqliteText = text.replace(/\$(\d+)/g, '?').replace(/RETURNING.*/i, '');
  
  return new Promise((resolve, reject) => {
    if (text.trim().toUpperCase().startsWith('SELECT')) {
      db.all(sqliteText, params, (err, rows) => {
        if (err) reject(err); else resolve({ rows });
      });
    } else {
      db.run(sqliteText, params, function(err) {
        if (err) {
          reject(err);
        } else {
          const id = this.lastID;
          if (hasReturning) {
            // Very simple shim: if it's an insert, try to fetch the row back
            // This is fragile but works for the current route logic
            const tableMatch = text.match(/INTO\s+(\w+)/i) || text.match(/UPDATE\s+(\w+)/i);
            if (tableMatch) {
              const table = tableMatch[1];
              db.get(`SELECT * FROM ${table} WHERE rowid = ?`, [id], (err, row) => {
                if (err || !row) resolve({ rows: [] });
                else resolve({ rows: [row] });
              });
            } else {
              resolve({ rows: [] });
            }
          } else {
            resolve({ rows: [], lastID: id });
          }
        }
      });
    }
  });
};

module.exports = { pool: db, query: extendedQuery };
