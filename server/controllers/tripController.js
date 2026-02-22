const Trip = require('../models/Trip');
const Expense = require('../models/Expense');
const logger = require('../utils/logger');

// @desc Create a new trip
// @route POST /api/trips
exports.createTrip = async (req, res, next) => {
  try {
    const trip = await Trip.create({ ...req.body, userId: req.user.id });
    res.status(201).json({ success: true, trip });
  } catch (err) {
    next(err);
  }
};

// @desc Get all trips for user
// @route GET /api/trips
exports.getTrips = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const query = { userId: req.user.id };
    if (status) query.status = status;

    const trips = await Trip.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Trip.countDocuments(query);

    res.status(200).json({
      success: true,
      trips,
      pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
};

// @desc Get single trip by ID
// @route GET /api/trips/:id
exports.getTripById = async (req, res, next) => {
  try {
    const trip = await Trip.findOne({ _id: req.params.id, userId: req.user.id });
    if (!trip) {
      return res.status(404).json({ success: false, message: 'Trip not found' });
    }
    res.status(200).json({ success: true, trip });
  } catch (err) {
    next(err);
  }
};

// @desc Update trip
// @route PUT /api/trips/:id
exports.updateTrip = async (req, res, next) => {
  try {
    const trip = await Trip.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!trip) {
      return res.status(404).json({ success: false, message: 'Trip not found' });
    }
    res.status(200).json({ success: true, trip });
  } catch (err) {
    next(err);
  }
};

// @desc Delete trip
// @route DELETE /api/trips/:id
exports.deleteTrip = async (req, res, next) => {
  try {
    const trip = await Trip.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!trip) {
      return res.status(404).json({ success: false, message: 'Trip not found' });
    }
    // Delete all expenses for this trip
    await Expense.deleteMany({ tripId: req.params.id });
    res.status(200).json({ success: true, message: 'Trip deleted successfully' });
  } catch (err) {
    next(err);
  }
};

// @desc Get trip stats
// @route GET /api/trips/stats
exports.getTripStats = async (req, res, next) => {
  try {
    const stats = await Trip.aggregate([
      { $match: { userId: req.user._id } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalBudget: { $sum: '$budget' },
          totalSpent: { $sum: '$totalExpenses' },
        },
      },
    ]);
    res.status(200).json({ success: true, stats });
  } catch (err) {
    next(err);
  }
};
