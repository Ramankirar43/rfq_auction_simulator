const express = require('express');
const c = require('../controllers/adminController');

const router = express.Router();

router.get('/admin/users', c.users);
router.post('/admin/users', c.createUserByAdmin);
router.delete('/admin/users/:id', c.removeUser);
router.get('/admin/past-auctions', c.pastAuctions);
router.delete('/admin/rfqs/:id', c.removePastAuction);

module.exports = router;
