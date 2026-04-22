const { listUsers, createUser, deleteUserByAdmin } = require('../services/adminService');
const { deletePastAuction, getRfqs } = require('../services/rfqService');

function ensureAdmin(req) {
  if (req.body?.requester_role !== 'ADMIN' && req.query?.requester_role !== 'ADMIN') {
    throw new Error('Only admin can perform this action');
  }
}

async function users(req, res, next) {
  try {
    ensureAdmin(req);
    res.json(await listUsers());
  } catch (e) {
    next(e);
  }
}

async function createUserByAdmin(req, res, next) {
  try {
    ensureAdmin(req);
    res.status(201).json(await createUser(req.body));
  } catch (e) {
    next(e);
  }
}

async function pastAuctions(req, res, next) {
  try {
    ensureAdmin(req);
    const all = await getRfqs();
    res.json(all.filter((rfq) => ['CLOSED', 'FORCE_CLOSED'].includes(rfq.status)));
  } catch (e) {
    next(e);
  }
}

async function removePastAuction(req, res, next) {
  try {
    ensureAdmin(req);
    const result = await deletePastAuction(req.params.id);
    req.app.get('io').emit('rfq_updated');
    res.json(result);
  } catch (e) {
    next(e);
  }
}

async function removeUser(req, res, next) {
  try {
    ensureAdmin(req);
    res.json(await deleteUserByAdmin(req.params.id));
  } catch (e) {
    next(e);
  }
}

module.exports = { users, createUserByAdmin, pastAuctions, removePastAuction, removeUser };
