const express = require('express');
const router = express.Router();
const { authenticate, authenticateAdmin } = require('../middleware/auth');
const { validateIdParam } = require('../middleware/validateIdParam');
const { raiseDispute, getDispute, resolveDispute } = require('../controllers/disputeController');

router.post('/', authenticate, raiseDispute);
router.get('/:id', authenticate, validateIdParam('id'), getDispute);
router.patch('/:id/resolve', authenticateAdmin, validateIdParam('id'), resolveDispute);

module.exports = router;
