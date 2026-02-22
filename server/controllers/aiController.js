const aiService = require('../services/aiService');
const Trip = require('../models/Trip');
const logger = require('../utils/logger');

// @desc Generate AI itinerary
// @route POST /api/ai/itinerary
exports.generateItinerary = async (req, res, next) => {
  try {
    const { destination, days, budget, interests, travelType, tripId } = req.body;

    if (!destination || !days) {
      return res.status(400).json({ success: false, message: 'Destination and days are required' });
    }

    const itinerary = await aiService.generateItinerary({
      destination,
      days: Number(days),
      budget: Number(budget) || 1000,
      interests: interests || [],
      travelType: travelType || 'solo',
    });

    // Save to trip if tripId provided
    if (tripId) {
      await Trip.findOneAndUpdate(
        { _id: tripId, userId: req.user.id },
        { itinerary },
        { new: true }
      );
    }

    res.status(200).json({ success: true, itinerary });
  } catch (err) {
    logger.error(`AI Itinerary generation error: ${err.message}`);
    next(err);
  }
};

// @desc Get travel recommendations
// @route POST /api/ai/recommendations
exports.getTravelRecommendations = async (req, res, next) => {
  try {
    const { destination, interests, budget, duration } = req.body;
    const recommendations = await aiService.getTravelRecommendations({
      destination,
      interests,
      budget,
      duration,
    });
    res.status(200).json({ success: true, recommendations });
  } catch (err) {
    next(err);
  }
};

// @desc Get packing list
// @route POST /api/ai/packing-list
exports.getPackingList = async (req, res, next) => {
  try {
    const { destination, duration, travelType, interests } = req.body;
    const packingList = await aiService.generatePackingList({
      destination,
      duration,
      travelType,
      interests,
    });
    res.status(200).json({ success: true, packingList });
  } catch (err) {
    next(err);
  }
};

// @desc Budget optimization
// @route POST /api/ai/budget
exports.optimizeBudget = async (req, res, next) => {
  try {
    const { destination, budget, days, travelType } = req.body;
    const budgetPlan = await aiService.optimizeBudget({
      destination,
      budget,
      days,
      travelType,
    });
    res.status(200).json({ success: true, budgetPlan });
  } catch (err) {
    next(err);
  }
};
