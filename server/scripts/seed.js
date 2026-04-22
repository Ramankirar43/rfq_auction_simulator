require('dotenv').config();
const fs = require('fs');
const path = require('path');
const db = require('../db');
(async()=>{
  try {
    const schema = fs.readFileSync(path.join(__dirname, '..', 'sql', 'schema.sql'),'utf8');
    const seed = fs.readFileSync(path.join(__dirname, '..', 'sql', 'seed.sql'),'utf8');
    await db.pool.query(schema);
    await db.pool.query(seed);
    console.log('Schema and demo users seeded successfully.');
  } catch (e) {
    console.error(e);
  } finally {
    await db.pool.end();
  }
})();
