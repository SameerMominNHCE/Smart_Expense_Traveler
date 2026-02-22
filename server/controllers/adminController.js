const User = require('../models/User');
const Trip = require('../models/Trip');
const Expense = require('../models/Expense');

// @desc Get admin stats
// @route GET /api/admin/stats
exports.getStats = async (req, res, next) => {
  try {
    const [userCount, tripCount, expenseStats, recentUsers, recentTrips] = await Promise.all([
      User.countDocuments(),
      Trip.countDocuments(),
      Expense.aggregate([{ $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } }]),
      User.find().sort({ createdAt: -1 }).limit(5).select('name email createdAt role'),
      Trip.find().sort({ createdAt: -1 }).limit(5).populate('userId', 'name email'),
    ]);

    const monthlyUsers = await User.aggregate([
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': -1, '_id.month': -1 } },
      { $limit: 12 },
    ]);

    res.status(200).json({
      success: true,
      stats: {
        userCount,
        tripCount,
        totalExpenses: expenseStats[0]?.total || 0,
        expenseCount: expenseStats[0]?.count || 0,
        recentUsers,
        recentTrips,
        monthlyUsers,
      },
    });
  } catch (err) {
    next(err);
  }
};

// @desc Get all users
// @route GET /api/admin/users
exports.getAllUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, search } = req.query;
    const query = {};
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const users = await User.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .select('-password');

    const total = await User.countDocuments(query);

    res.status(200).json({
      success: true,
      users,
      pagination: { page: Number(page), limit: Number(limit), total },
    });
  } catch (err) {
    next(err);
  }
};

// @desc Update user role
// @route PATCH /api/admin/users/:id/role
exports.updateUserRole = async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role: req.body.role },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.status(200).json({ success: true, user });
  } catch (err) {
    next(err);
  }
};

// @desc Delete user
// @route DELETE /api/admin/users/:id
exports.deleteUser = async (req, res, next) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'User deleted' });
  } catch (err) {
    next(err);
  }
};
