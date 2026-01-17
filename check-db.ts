import Database from 'better-sqlite3';

const db = new Database('./hospital.db');
const results = db.prepare('SELECT * FROM doctors').all();
console.log('📊 Doctors in database:');
console.log(JSON.stringify(results, null, 2));
db.close();
