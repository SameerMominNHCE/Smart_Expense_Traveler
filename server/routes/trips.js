const express = require('express');
const router = express.Router();
const tripController = require('../controllers/tripController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.route('/')
  .get(tripController.getTrips)
  .post(tripController.createTrip);

router.get('/stats', tripController.getTripStats);

router.route('/:id')
  .get(tripController.getTripById)
  .put(tripController.updateTrip)
  .delete(tripController.deleteTrip);

module.exports = router;
