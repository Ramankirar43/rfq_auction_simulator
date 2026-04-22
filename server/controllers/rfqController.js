const { createRfq, getRfqs, getRfqById, getLogs } = require('../services/rfqService');
const { getBidsByRfq, submitBid } = require('../services/bidService');

async function create(req,res,next){ try { const rfq = await createRfq(req.body, req.body.buyer_id); req.app.get('io').emit('rfq_updated'); res.status(201).json(rfq); } catch(e){ next(e);} }
async function list(req,res,next){ try { res.json(await getRfqs()); } catch(e){ next(e);} }
async function detail(req,res,next){ try { const rfq = await getRfqById(req.params.id); if(!rfq) return res.status(404).json({message:'RFQ not found'}); res.json(rfq);} catch(e){next(e);} }
async function placeBid(req,res,next){ try { const result = await submitBid(req.params.id, req.body.supplier_id, req.body); const io = req.app.get('io'); io.to('auction_' + req.params.id).emit('auction_update', { rfqId: req.params.id, ...result }); io.emit('rfq_updated'); res.status(201).json(result); } catch(e){ next(e);} }
async function bids(req,res,next){ try { res.json(await getBidsByRfq(req.params.id)); } catch(e){ next(e);} }
async function logs(req,res,next){ try { res.json(await getLogs(req.params.id)); } catch(e){ next(e);} }
module.exports = { create, list, detail, placeBid, bids, logs };
