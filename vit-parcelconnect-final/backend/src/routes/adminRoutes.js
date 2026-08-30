const express = require('express');
const router = express.Router();
const { authenticateAdmin } = require('../middleware/auth');
const { adminLogin } = require('../controllers/authController');
const { listUsers, listTransactions, listDisputes } = require('../controllers/adminController');

router.post('/login', adminLogin);

router.get('/users', authenticateAdmin, listUsers);
router.get('/transactions', authenticateAdmin, listTransactions);
router.get('/disputes', authenticateAdmin, listDisputes);

module.exports = router;
