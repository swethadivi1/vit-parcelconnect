const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { validateIdParam } = require('../middleware/validateIdParam');
const {
  createTrip, browseTrips, getTripById, myTrips, updateTrip, cancelTrip
} = require('../controllers/tripController');

router.post('/', authenticate, createTrip);
router.get('/', authenticate, browseTrips);
router.get('/mine', authenticate, myTrips);
router.get('/:id', authenticate, validateIdParam('id'), getTripById);
router.put('/:id', authenticate, validateIdParam('id'), updateTrip);
router.delete('/:id', authenticate, validateIdParam('id'), cancelTrip);

module.exports = router;
