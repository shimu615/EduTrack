const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, '..', 'edutrack.db'));
db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS students (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    phone TEXT DEFAULT '',
    department TEXT NOT NULL,
    semester INTEGER NOT NULL CHECK (semester BETWEEN 1 AND 12),
    status TEXT NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive')),
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
`);

const count = db.prepare('SELECT COUNT(*) AS count FROM students').get().count;
if (count === 0) {
  const insert = db.prepare(`INSERT INTO students (student_id, name, email, phone, department, semester, status)
    VALUES (?, ?, ?, ?, ?, ?, ?)`);
  const seed = db.transaction(() => {
    [
      ['ET-1001', 'Ayesha Rahman', 'ayesha@example.com', '+8801700000001', 'Computer Science', 6, 'Active'],
      ['ET-1002', 'Tanvir Ahmed', 'tanvir@example.com', '+8801700000002', 'Business', 4, 'Active'],
      ['ET-1003', 'Nusrat Jahan', 'nusrat@example.com', '+8801700000003', 'Electrical Engineering', 8, 'Inactive'],
      ['ET-1004', 'Sabbir Hasan', 'sabbir@example.com', '+8801700000004', 'Computer Science', 2, 'Active']
    ].forEach(row => insert.run(...row));
  });
  seed();
}

module.exports = db;
