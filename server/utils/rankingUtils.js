function buildRankings(bids) {
  const bestBySupplier = new Map();
  bids.forEach((bid) => {
    const current = bestBySupplier.get(bid.supplier_id);
    if (!current || Number(bid.bid_amount) < Number(current.bid_amount)) {
      bestBySupplier.set(bid.supplier_id, bid);
    }
  });
  return [...bestBySupplier.values()]
    .sort((a, b) => Number(a.bid_amount) - Number(b.bid_amount))
    .map((bid, index) => ({
      supplier_id: bid.supplier_id,
      supplier_name: bid.supplier_name,
      rank: "L" + (index + 1),
      bid_amount: bid.bid_amount,
    }));
}
module.exports = { buildRankings };
