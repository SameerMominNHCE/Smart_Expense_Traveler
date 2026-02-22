const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema(
  {
    tripId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Trip',
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0, 'Amount cannot be negative'],
    },
    currency: {
      type: String,
      default: 'USD',
    },
    category: {
      type: String,
      enum: ['food', 'transport', 'accommodation', 'activities', 'shopping', 'health', 'other'],
      required: [true, 'Category is required'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
    },
    date: {
      type: Date,
      default: Date.now,
    },
    paidBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    splitBetween: [
      {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        amount: Number,
        name: String,
        settled: { type: Boolean, default: false },
      },
    ],
    receipt: String,
    tags: [String],
    isRecurring: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// Update trip totalExpenses after save
expenseSchema.post('save', async function () {
  const Trip = mongoose.model('Trip');
  const result = await mongoose.model('Expense').aggregate([
    { $match: { tripId: this.tripId } },
    { $group: { _id: null, total: { $sum: '$amount' } } },
  ]);
  const total = result[0]?.total || 0;
  await Trip.findByIdAndUpdate(this.tripId, { totalExpenses: total });
});

expenseSchema.post('findOneAndDelete', async function (doc) {
  if (doc) {
    const Trip = mongoose.model('Trip');
    const result = await mongoose.model('Expense').aggregate([
      { $match: { tripId: doc.tripId } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);
    const total = result[0]?.total || 0;
    await Trip.findByIdAndUpdate(doc.tripId, { totalExpenses: total });
  }
});

module.exports = mongoose.model('Expense', expenseSchema);
