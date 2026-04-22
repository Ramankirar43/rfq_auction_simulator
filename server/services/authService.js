const db = require('../db');
async function loginDemo(email, password) {
  const { rows } = await db.query('SELECT id, name, email, role FROM users WHERE email=$1 AND password=$2', [email, password]);
  return rows[0] || null;
}
async function getDemoUsers() {
  const { rows } = await db.query("SELECT id, name, email, role FROM users WHERE role IN ('ADMIN','BUYER','SUPPLIER') ORDER BY role, created_at ASC");
  return rows;
}
module.exports = { loginDemo, getDemoUsers };
