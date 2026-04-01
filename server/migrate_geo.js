const { getDb } = require('./db/connection');
const db = getDb();

const columns = [
  ['latitude', 'REAL'],
  ['longitude', 'REAL'],
  ['geo_address', 'TEXT'],
  ['geo_verified', 'TEXT DEFAULT "PENDING"']
];

columns.forEach(([name, type]) => {
  try {
    db.exec(`ALTER TABLE complaints ADD COLUMN ${name} ${type}`);
    console.log(`Added column: ${name}`);
  } catch (e) {
    console.log(`Column ${name} already exists`);
  }
});

const cols = db.prepare('PRAGMA table_info(complaints)').all();
console.log('Complaint columns:', cols.map(c => c.name));
