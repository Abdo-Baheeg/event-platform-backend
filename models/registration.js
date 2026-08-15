const mongoose = require('mongoose');
const { Schema } = mongoose;

const registrationSchema = new Schema({
  eventId: {
    type: Schema.Types.ObjectId,
    ref: 'Event',
    required: [true, 'Event reference is required'],
  },

  name: {
    type: String,
    required: [true, 'Attendee name is required'],
    trim: true,
    minlength: [2, 'Name must be at least 2 characters'],
    maxlength: [100, 'Name cannot exceed 100 characters'],
  },

  email: {
    type: String,
    required: [true, 'Email is required'],
    trim: true,
    lowercase: true,
    match: [
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      'Please provide a valid email address',
    ],
  },

  registeredAt: {
    type: Date,
    default: Date.now,
  },
});

// ── Prevent duplicate registration (same person, same event) ─────────
registrationSchema.index({ eventId: 1, email: 1 }, { unique: true });

// ── Fast lookup: all registrations for a given event ─────────────────
registrationSchema.index({ eventId: 1 });

const Registration = mongoose.model('Registration', registrationSchema);

module.exports = Registration;
