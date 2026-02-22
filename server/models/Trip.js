const mongoose = require('mongoose');

const itineraryItemSchema = new mongoose.Schema({
  day: { type: Number, required: true },
  date: String,
  activities: [
    {
      time: String,
      title: String,
      description: String,
      location: String,
      estimatedCost: { type: Number, default: 0 },
      category: String,
      duration: String,
      tips: String,
    },
  ],
});

const tripSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    destination: {
      type: String,
      required: [true, 'Destination is required'],
      trim: true,
    },
    country: String,
    coverImage: String,
    startDate: {
      type: Date,
      required: [true, 'Start date is required'],
    },
    endDate: {
      type: Date,
      required: [true, 'End date is required'],
    },
    budget: {
      type: Number,
      required: [true, 'Budget is required'],
      min: [0, 'Budget cannot be negative'],
    },
    totalExpenses: {
      type: Number,
      default: 0,
    },
    travelType: {
      type: String,
      enum: ['solo', 'couple', 'family', 'group', 'business'],
      default: 'solo',
    },
    interests: [String],
    notes: String,
    groupMembers: [
      {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        role: { type: String, enum: ['owner', 'editor', 'viewer'], default: 'viewer' },
        name: String,
        email: String,
      },
    ],
    itinerary: [itineraryItemSchema],
    status: {
      type: String,
      enum: ['planning', 'active', 'completed', 'cancelled'],
      default: 'planning',
    },
    isGroupTrip: {
      type: Boolean,
      default: false,
    },
    isPublic: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// Virtual for duration
tripSchema.virtual('duration').get(function () {
  if (this.startDate && this.endDate) {
    const diff = this.endDate - this.startDate;
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  }
  return 0;
});

tripSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Trip', tripSchema);
