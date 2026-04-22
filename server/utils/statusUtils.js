function getAuctionStatus(rfq, now = new Date()) {
  const start = new Date(rfq.start_time);
  const close = new Date(rfq.close_time);
  const forced = new Date(rfq.forced_close_time);
  if (now < start) return 'UPCOMING';
  if (now >= forced) return 'FORCE_CLOSED';
  if (now >= close) return 'CLOSED';
  return 'ACTIVE';
}
module.exports = { getAuctionStatus };
