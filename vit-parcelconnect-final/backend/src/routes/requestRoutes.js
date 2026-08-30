const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { validateIdParam } = require('../middleware/validateIdParam');
const {
  createRequest, myOutgoingRequests, incomingRequests, getRequestById,
  acceptRequest, rejectRequest, updateStatus
} = require('../controllers/requestController');

router.post('/', authenticate, createRequest);
router.get('/mine', authenticate, myOutgoingRequests);
router.get('/incoming', authenticate, incomingRequests);
router.get('/:id', authenticate, validateIdParam('id'), getRequestById);
router.patch('/:id/accept', authenticate, validateIdParam('id'), acceptRequest);
router.patch('/:id/reject', authenticate, validateIdParam('id'), rejectRequest);
router.patch('/:id/status', authenticate, validateIdParam('id'), updateStatus);

module.exports = router;
