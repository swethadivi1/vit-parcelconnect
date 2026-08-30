const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { validateIdParam } = require('../middleware/validateIdParam');
const {
  generateOtpForRequest, verifyOtp, getTransactionByRequest, myTransactionHistory
} = require('../controllers/transactionController');

router.get('/history', authenticate, myTransactionHistory);
router.post('/:requestId/generate-otp', authenticate, validateIdParam('requestId'), generateOtpForRequest);
router.post('/:requestId/verify-otp', authenticate, validateIdParam('requestId'), verifyOtp);
router.get('/:requestId', authenticate, validateIdParam('requestId'), getTransactionByRequest);

module.exports = router;
