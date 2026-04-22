const db = require('../db');
const { buildRankings } = require('../utils/rankingUtils');
const { getAuctionStatus } = require('../utils/statusUtils');

async function getBidsByRfq(rfqId) {
  const { rows } = await db.query("SELECT b.*, u.name AS supplier_name FROM bids b JOIN users u ON u.id=b.supplier_id WHERE b.rfq_id=$1 ORDER BY b.bid_amount ASC, b.created_at ASC", [rfqId]);
  return rows;
}

function inTriggerWindow(rfq, now) {
  const close = new Date(rfq.close_time);
  const windowStart = new Date(close.getTime() - Number(rfq.trigger_window_minutes) * 60000);
  return now >= windowStart && now <= close;
}

function parseTriggerTypes(rfq) {
  if (rfq.trigger_types && typeof rfq.trigger_types === 'string') {
    return rfq.trigger_types.split(',').map((v) => v.trim()).filter(Boolean);
  }
  return rfq.trigger_type ? [rfq.trigger_type] : ['A'];
}

async function submitBid(rfqId, supplierId, payload) {
  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');
    const rfqRes = await client.query('SELECT * FROM rfqs WHERE id=$1 FOR UPDATE', [rfqId]);
    const rfq = rfqRes.rows[0];
    if (!rfq) throw new Error('RFQ not found');
    const now = new Date();
    const status = getAuctionStatus(rfq, now);
    if (status !== 'ACTIVE') throw new Error('Auction is not active');
    if (now > new Date(rfq.forced_close_time)) throw new Error('Auction reached forced close time');

    const bidsRes = await client.query("SELECT b.*, u.name AS supplier_name FROM bids b JOIN users u ON u.id=b.supplier_id WHERE rfq_id=$1 ORDER BY b.bid_amount ASC, b.created_at ASC", [rfqId]);
    const currentBids = bidsRes.rows;
    const currentLowest = currentBids.length ? Number(currentBids[0].bid_amount) : null;
    const freight = Number(payload.freight_charges);
    const origin = Number(payload.origin_charges);
    const destination = Number(payload.destination_charges);
    if ([freight, origin, destination].some((value) => Number.isNaN(value) || value < 0)) {
      throw new Error('Invalid charges');
    }
    const nextAmount = Number((freight + origin + destination).toFixed(2));
    if (nextAmount <= 0) throw new Error('Invalid bid amount');
    if (currentLowest !== null && nextAmount >= currentLowest) throw new Error('Bid must be lower than current lowest bid');

    const prevRanks = buildRankings(currentBids);
    const prevL1 = prevRanks[0] ? prevRanks[0].supplier_id : null;

    const insertQ = "INSERT INTO bids (rfq_id, supplier_id, carrier_name, bid_amount, freight_charges, origin_charges, destination_charges, transit_time, validity) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *";
    const ins = await client.query(insertQ, [rfqId, supplierId, payload.carrier_name, nextAmount, freight, origin, destination, payload.transit_time, payload.validity]);

    const newBids = currentBids.concat([{ ...ins.rows[0], supplier_name: payload.supplier_name }]).sort((a,b)=>Number(a.bid_amount)-Number(b.bid_amount));
    const newRanks = buildRankings(newBids);
    const newL1 = newRanks[0] ? newRanks[0].supplier_id : null;

    await client.query("INSERT INTO auction_logs (rfq_id, event_type, message) VALUES ($1,$2,$3)", [rfqId, 'BID_SUBMITTED', 'Supplier ' + payload.supplier_name + ' submitted bid ' + nextAmount + '.']);

    let extended = false;
    let reason = '';
    if (inTriggerWindow(rfq, now)) {
      const triggerTypes = parseTriggerTypes(rfq);
      const reasons = [];
      if (triggerTypes.includes('A')) {
        extended = true;
        reasons.push('Bid received in trigger window');
      }
      if (triggerTypes.includes('B')) {
        const prev = JSON.stringify(prevRanks.map((r)=>[r.supplier_id,r.rank]));
        const next = JSON.stringify(newRanks.map((r)=>[r.supplier_id,r.rank]));
        if (prev !== next) {
          extended = true;
          reasons.push('Supplier rank changed in trigger window');
        }
      }
      if (triggerTypes.includes('C') && prevL1 !== newL1) {
        extended = true;
        reasons.push('Lowest bidder (L1) changed in trigger window');
      }
      reason = reasons.join('; ');
    }

    let updatedRfq = rfq;
    if (extended) {
      const close = new Date(rfq.close_time);
      const forced = new Date(rfq.forced_close_time);
      const proposed = new Date(close.getTime() + Number(rfq.extension_duration_minutes) * 60000);
      const nextClose = proposed > forced ? forced : proposed;
      await client.query('UPDATE rfqs SET close_time=$1 WHERE id=$2', [nextClose, rfqId]);
      updatedRfq = { ...rfq, close_time: nextClose };
      await client.query("INSERT INTO auction_logs (rfq_id, event_type, message) VALUES ($1,$2,$3)", [rfqId, 'AUCTION_EXTENDED', 'Auction extended to ' + nextClose.toLocaleString() + ' because ' + reason + '.']);
    }

    await client.query('COMMIT');
    const latestBids = await getBidsByRfq(rfqId);
    return { bid: ins.rows[0], bids: latestBids, rankings: buildRankings(latestBids), rfq: updatedRfq, extensionReason: reason, extended };
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }
}

module.exports = { submitBid, getBidsByRfq };
