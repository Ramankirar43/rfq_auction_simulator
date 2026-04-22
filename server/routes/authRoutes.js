const express = require('express');
const { login, demoUsers } = require('../controllers/authController');

const router = express.Router();

router.post('/login-demo', login);
router.get('/demo-users', demoUsers);

module.exports = router;
