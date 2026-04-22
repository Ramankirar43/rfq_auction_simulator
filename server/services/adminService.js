const db = require('../db');

async function listUsers() {
  const { rows } = await db.query("SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC");
  return rows;
}

async function createUser(payload) {
  const role = (payload.role || '').toUpperCase();
  if (!['BUYER', 'SUPPLIER'].includes(role)) throw new Error('Role must be BUYER or SUPPLIER');
  if (!payload.name || !payload.email) throw new Error('Name and email are required');
  const q = "INSERT INTO users (name, email, password, role) VALUES ($1,$2,$3,$4) RETURNING id, name, email, role, created_at";
  const { rows } = await db.query(q, [payload.name, payload.email, payload.password || '1234', role]);
  return rows[0];
}

async function deleteUserByAdmin(userId) {
  const { rows } = await db.query("SELECT id, role FROM users WHERE id=$1", [userId]);
  const target = rows[0];
  if (!target) throw new Error('User not found');
  if (!['BUYER', 'SUPPLIER'].includes(target.role)) {
    throw new Error('Admin can delete only buyers or suppliers');
  }
  try {
    await db.query("DELETE FROM users WHERE id=$1", [userId]);
    return { deleted: true };
  } catch (error) {
    if (error.code === '23503') {
      throw new Error('Cannot delete user with existing RFQs or bids');
    }
    throw error;
  }
}

module.exports = { listUsers, createUser, deleteUserByAdmin };
