import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
// สร้าง database file
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, '..', 'hospital.db');
const db = new Database(dbPath);
// Enable foreign keys
db.pragma('foreign_keys = ON');
// สร้างตาราแพทย์
db.exec(`
  CREATE TABLE IF NOT EXISTS doctors (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    specialty TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    hireDate TEXT NOT NULL,
    createdAt TEXT DEFAULT CURRENT_TIMESTAMP
  )
`);
console.log('✅ Database initialized:', dbPath);
// เตรียม statements
const stmts = {
    getAllDoctors: db.prepare('SELECT * FROM doctors ORDER BY id DESC'),
    getDoctorById: db.prepare('SELECT * FROM doctors WHERE id = ?'),
    insertDoctor: db.prepare(`
    INSERT INTO doctors (name, specialty, phone, email, hireDate)
    VALUES (?, ?, ?, ?, ?)
  `),
    updateDoctor: db.prepare(`
    UPDATE doctors 
    SET name = ?, specialty = ?, phone = ?, email = ?, hireDate = ?
    WHERE id = ?
  `),
    deleteDoctor: db.prepare('DELETE FROM doctors WHERE id = ?'),
    checkEmailExists: db.prepare('SELECT id FROM doctors WHERE email = ? AND id != ?')
};
export { db, stmts, dbPath };
