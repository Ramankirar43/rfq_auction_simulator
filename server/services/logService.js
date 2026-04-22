const db = require('../db');
async function createLog(rfqId, eventType, message) {
  await db.query('INSERT INTO auction_logs (rfq_id, event_type, message) VALUES ($1,$2,$3)', [rfqId, eventType, message]);
}
module.exports = { createLog };
