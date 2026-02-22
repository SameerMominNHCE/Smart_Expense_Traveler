const Expense = require('../models/Expense');
const Trip = require('../models/Trip');

// @desc Add expense to a trip
// @route POST /api/expenses
exports.addExpense = async (req, res, next) => {
  try {
    const { tripId } = req.body;
    const trip = await Trip.findOne({ _id: tripId, userId: req.user.id });
    if (!trip) {
      return res.status(404).json({ success: false, message: 'Trip not found' });
    }

    const expense = await Expense.create({ ...req.body, userId: req.user.id });
    res.status(201).json({ success: true, expense });
  } catch (err) {
    next(err);
  }
};

// @desc Get expenses by trip
// @route GET /api/expenses/trip/:tripId
exports.getExpensesByTrip = async (req, res, next) => {
  try {
    const trip = await Trip.findOne({ _id: req.params.tripId, userId: req.user.id });
    if (!trip) {
      return res.status(404).json({ success: false, message: 'Trip not found' });
    }

    const expenses = await Expense.find({ tripId: req.params.tripId }).sort({ date: -1 });

    // Group by category
    const byCategory = expenses.reduce((acc, exp) => {
      if (!acc[exp.category]) acc[exp.category] = { total: 0, items: [] };
      acc[exp.category].total += exp.amount;
      acc[exp.category].items.push(exp);
      return acc;
    }, {});

    const totalSpent = expenses.reduce((sum, exp) => sum + exp.amount, 0);

    res.status(200).json({ success: true, expenses, byCategory, totalSpent });
  } catch (err) {
    next(err);
  }
};

// @desc Update expense
// @route PUT /api/expenses/:id
exports.updateExpense = async (req, res, next) => {
  try {
    const expense = await Expense.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!expense) {
      return res.status(404).json({ success: false, message: 'Expense not found' });
    }
    res.status(200).json({ success: true, expense });
  } catch (err) {
    next(err);
  }
};

// @desc Delete expense
// @route DELETE /api/expenses/:id
exports.deleteExpense = async (req, res, next) => {
  try {
    const expense = await Expense.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!expense) {
      return res.status(404).json({ success: false, message: 'Expense not found' });
    }
    res.status(200).json({ success: true, message: 'Expense deleted' });
  } catch (err) {
    next(err);
  }
};

// @desc Get expense analytics
// @route GET /api/expenses/analytics/:tripId
exports.getExpenseAnalytics = async (req, res, next) => {
  try {
    const analytics = await Expense.aggregate([
      { $match: { tripId: require('mongoose').Types.ObjectId.createFromHexString(req.params.tripId) } },
      {
        $group: {
          _id: '$category',
          total: { $sum: '$amount' },
          count: { $sum: 1 },
          avgAmount: { $avg: '$amount' },
        },
      },
      { $sort: { total: -1 } },
    ]);
    res.status(200).json({ success: true, analytics });
  } catch (err) {
    next(err);
  }
};
