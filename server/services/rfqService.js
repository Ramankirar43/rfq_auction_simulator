const db = require('../db');
const { getAuctionStatus } = require('../utils/statusUtils');
const { createLog } = require('./logService');

async function refreshStatuses() {
  const { rows } = await db.query('SELECT id, start_time, close_time, forced_close_time, status FROM rfqs');
  const changed = [];
  for (const rfq of rows) {
    const next = getAuctionStatus(rfq);
    if (next !== rfq.status) {
      await db.query('UPDATE rfqs SET status=$1 WHERE id=$2', [next, rfq.id]);
      changed.push({ id: rfq.id, status: next });
      if (next === 'CLOSED') await createLog(rfq.id, 'AUCTION_CLOSED', 'Auction closed at bid close time.');
      if (next === 'FORCE_CLOSED') await createLog(rfq.id, 'AUCTION_FORCE_CLOSED', 'Auction force closed at forced close time.');
    }
  }
  return changed;
}

async function createRfq(payload, buyerId) {
  if (!payload.rfq_name || !payload.reference_id) throw new Error('RFQ name and reference ID are required');
  if (new Date(payload.start_time) >= new Date(payload.close_time)) throw new Error('Start time must be before close time');
  if (new Date(payload.forced_close_time) <= new Date(payload.close_time)) throw new Error('Forced close time must be later than close time');

  const buyer = await db.query('SELECT id, role FROM users WHERE id=$1', [buyerId]);
  if (!buyer.rows[0] || buyer.rows[0].role !== 'BUYER') throw new Error('Only buyer can create RFQ');

  const triggerTypes = Array.isArray(payload.trigger_types) ? payload.trigger_types : [payload.trigger_type || 'A'];
  const cleanedTriggers = [...new Set(triggerTypes.filter((value) => ['A', 'B', 'C'].includes(value)))];
  if (!cleanedTriggers.length) throw new Error('At least one valid trigger type is required');

  const q = "INSERT INTO rfqs (rfq_name, reference_id, buyer_id, start_time, close_time, forced_close_time, pickup_service_date, source_address, destination_address, trigger_window_minutes, extension_duration_minutes, trigger_type, trigger_types, status) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,'UPCOMING') RETURNING *";
  const params = [payload.rfq_name, payload.reference_id, buyerId, payload.start_time, payload.close_time, payload.forced_close_time, payload.pickup_service_date, payload.source_address || null, payload.destination_address || null, payload.trigger_window_minutes, payload.extension_duration_minutes, cleanedTriggers[0], cleanedTriggers.join(',')];
  const { rows } = await db.query(q, params);
  await createLog(rows[0].id, 'RFQ_CREATED', 'RFQ ' + rows[0].rfq_name + ' created by buyer.');
  return rows[0];
}

async function getRfqs() {
  await refreshStatuses();
  const { rows } = await db.query("SELECT rfq.*, u.name AS buyer_name, (SELECT MIN(bid_amount) FROM bids b WHERE b.rfq_id=rfq.id) AS current_lowest_bid FROM rfqs rfq JOIN users u ON u.id = rfq.buyer_id ORDER BY rfq.created_at DESC");
  return rows;
}

async function getRfqById(id) {
  await refreshStatuses();
  const { rows } = await db.query("SELECT rfq.*, u.name AS buyer_name, (SELECT MIN(bid_amount) FROM bids b WHERE b.rfq_id=rfq.id) AS current_lowest_bid FROM rfqs rfq JOIN users u ON u.id = rfq.buyer_id WHERE rfq.id=$1", [id]);
  return rows[0] || null;
}

async function getLogs(id) {
  const { rows } = await db.query('SELECT * FROM auction_logs WHERE rfq_id=$1 ORDER BY created_at DESC', [id]);
  return rows;
}

async function deletePastAuction(rfqId) {
  await refreshStatuses();
  const { rows } = await db.query('SELECT id, status, close_time, forced_close_time FROM rfqs WHERE id=$1', [rfqId]);
  const rfq = rows[0];
  if (!rfq) throw new Error('RFQ not found');
  if (!['CLOSED', 'FORCE_CLOSED'].includes(rfq.status)) throw new Error('Only past auctions can be deleted');
  await db.query('DELETE FROM rfqs WHERE id=$1', [rfqId]);
  return { deleted: true };
}

module.exports = { createRfq, getRfqs, getRfqById, getLogs, refreshStatuses, deletePastAuction };
