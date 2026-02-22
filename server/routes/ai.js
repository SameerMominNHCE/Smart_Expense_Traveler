const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');
const { protect } = require('../middleware/auth');
const { aiRateLimiter } = require('../middleware/rateLimiter');

router.use(protect, aiRateLimiter);

router.post('/itinerary', aiController.generateItinerary);
router.post('/recommendations', aiController.getTravelRecommendations);
router.post('/packing-list', aiController.getPackingList);
router.post('/budget', aiController.optimizeBudget);

module.exports = router;
