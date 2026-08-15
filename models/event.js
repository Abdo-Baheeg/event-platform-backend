const mongoose = require('mongoose');
const { Schema } = mongoose;

const eventSchema = new Schema(
  {
    title: {
      type: String,
      required: [true, 'Event title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [150, 'Title cannot exceed 150 characters'],
    },

    category: {
      type: String,
      required: [true, 'Event category is required'],
      trim: true,
      lowercase: true,
    },

    location: {
      type: String,
      required: [true, 'Event location is required'],
      trim: true,
    },

    date: {
      type: Date,
      required: [true, 'Event date is required'],
    },

    capacity: {
      type: Number,
      required: [true, 'Event capacity is required'],
      min: [1, 'Capacity must be at least 1'],
    },

    description: {
      type: String,
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// ── Indexes ──────────────────────────────────────────────────────────
eventSchema.index({ date: 1 });
eventSchema.index({ category: 1, date: 1 });

const Event = mongoose.model('Event', eventSchema);

module.exports = Event;