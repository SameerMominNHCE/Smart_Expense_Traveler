const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema(
  {
    tripId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Trip',
      required: true,
    },
    name: {
      type: String,
      required: [true, 'Activity name is required'],
      trim: true,
    },
    location: {
      type: String,
      trim: true,
    },
    timeSlot: {
      date: Date,
      startTime: String,
      endTime: String,
    },
    estimatedCost: {
      type: Number,
      default: 0,
    },
    category: {
      type: String,
      enum: ['sightseeing', 'food', 'adventure', 'culture', 'shopping', 'transport', 'accommodation', 'other'],
      default: 'other',
    },
    duration: String,
    notes: String,
    googlePlaceId: String,
    isBooked: {
      type: Boolean,
      default: false,
    },
    bookingReference: String,
    rating: {
      type: Number,
      min: 1,
      max: 5,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Activity', activitySchema);
