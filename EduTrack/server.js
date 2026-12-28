const express = require('express');
const path = require('path');
const db = require('./src/database');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/dashboard', (req, res) => {
  const total = db.prepare('SELECT COUNT(*) AS count FROM students').get().count;
  const active = db.prepare("SELECT COUNT(*) AS count FROM students WHERE status = 'Active'").get().count;
  const inactive = db.prepare("SELECT COUNT(*) AS count FROM students WHERE status = 'Inactive'").get().count;
  const departments = db.prepare('SELECT department, COUNT(*) AS count FROM students GROUP BY department ORDER BY count DESC').all();
  res.json({ total, active, inactive, departments });
});

app.get('/api/students', (req, res) => {
  const search = String(req.query.search || '').trim();
  const status = String(req.query.status || '').trim();
  let sql = 'SELECT * FROM students WHERE 1=1';
  const params = [];
  if (search) {
    sql += ' AND (name LIKE ? OR email LIKE ? OR student_id LIKE ? OR department LIKE ?)';
    const q = `%${search}%`;
    params.push(q, q, q, q);
  }
  if (status && ['Active', 'Inactive'].includes(status)) {
    sql += ' AND status = ?';
    params.push(status);
  }
  sql += ' ORDER BY created_at DESC';
  res.json(db.prepare(sql).all(...params));
});

app.get('/api/students/:id', (req, res) => {
  const student = db.prepare('SELECT * FROM students WHERE id = ?').get(req.params.id);
  if (!student) return res.status(404).json({ error: 'Student not found.' });
  res.json(student);
});

app.post('/api/students', (req, res) => {
  const { student_id, name, email, phone = '', department, semester, status = 'Active' } = req.body;
  if (!student_id || !name || !email || !department || !semester) {
    return res.status(400).json({ error: 'Student ID, name, email, department and semester are required.' });
  }
  if (!['Active', 'Inactive'].includes(status)) return res.status(400).json({ error: 'Invalid status.' });
  try {
    const result = db.prepare(`INSERT INTO students (student_id, name, email, phone, department, semester, status)
      VALUES (?, ?, ?, ?, ?, ?, ?)`).run(
      String(student_id).trim(), String(name).trim(), String(email).trim(),
      String(phone).trim(), String(department).trim(), Number(semester), status
    );
    res.status(201).json(db.prepare('SELECT * FROM students WHERE id = ?').get(result.lastInsertRowid));
  } catch (error) {
    if (String(error.code).includes('SQLITE_CONSTRAINT')) return res.status(409).json({ error: 'Student ID or email already exists.' });
    res.status(500).json({ error: 'Could not create student.' });
  }
});

app.put('/api/students/:id', (req, res) => {
  const { student_id, name, email, phone = '', department, semester, status } = req.body;
  if (!student_id || !name || !email || !department || !semester || !['Active', 'Inactive'].includes(status)) {
    return res.status(400).json({ error: 'Please provide all required fields and a valid status.' });
  }
  try {
    const result = db.prepare(`UPDATE students SET student_id=?, name=?, email=?, phone=?, department=?, semester=?, status=?
      WHERE id=?`).run(String(student_id).trim(), String(name).trim(), String(email).trim(),
      String(phone).trim(), String(department).trim(), Number(semester), status, req.params.id);
    if (!result.changes) return res.status(404).json({ error: 'Student not found.' });
    res.json(db.prepare('SELECT * FROM students WHERE id = ?').get(req.params.id));
  } catch (error) {
    if (String(error.code).includes('SQLITE_CONSTRAINT')) return res.status(409).json({ error: 'Student ID or email already exists.' });
    res.status(500).json({ error: 'Could not update student.' });
  }
});

app.delete('/api/students/:id', (req, res) => {
  const result = db.prepare('DELETE FROM students WHERE id = ?').run(req.params.id);
  if (!result.changes) return res.status(404).json({ error: 'Student not found.' });
  res.json({ message: 'Student deleted.' });
});

app.listen(PORT, () => console.log(`EduTrack is running at http://localhost:${PORT}`));
