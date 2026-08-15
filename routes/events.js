const express = require('express');
const router = express.Router();
const { Event, Registration } = require('../models');

// ─────────────────────────────────────────────────────────────────────
// GET /api/events — list all events with optional query filters
// Query params: category, search (title substring), startDate, endDate
// ─────────────────────────────────────────────────────────────────────
router.get('/', async (req, res, next) => {
  try {
    const filter = {};

    if (req.query.category) {
      filter.category = req.query.category.toLowerCase();
    }

    if (req.query.search) {
      filter.title = { $regex: req.query.search, $options: 'i' };
    }

    // Date range filter
    if (req.query.startDate || req.query.endDate) {
      filter.date = {};
      if (req.query.startDate) filter.date.$gte = new Date(req.query.startDate);
      if (req.query.endDate) filter.date.$lte = new Date(req.query.endDate);
    }

    const events = await Event.find(filter).sort({ date: 1 });

    res.json({ success: true, data: events });
  } catch (err) {
    next(err);
  }
});

// ─────────────────────────────────────────────────────────────────────
// POST /api/events — create a new event
// ─────────────────────────────────────────────────────────────────────
router.post('/', async (req, res, next) => {
  try {
    const { title, category, location, date, capacity, description } = req.body;

    const event = await Event.create({
      title,
      category,
      location,
      date,
      capacity,
      description,
    });

    res.status(201).json({ success: true, data: event });
  } catch (err) {
    // Mongoose validation errors
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map((e) => e.message);
      return res
        .status(400)
        .json({ success: false, message: messages.join(', ') });
    }
    next(err);
  }
});

// ─────────────────────────────────────────────────────────────────────
// GET /api/events/:id — get a single event with registrationsCount
// ─────────────────────────────────────────────────────────────────────
router.get('/:id', async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res
        .status(404)
        .json({ success: false, message: 'Event not found' });
    }

    const registrationsCount = await Registration.countDocuments({
      eventId: event._id,
    });

    res.json({
      success: true,
      data: { ...event.toObject(), registrationsCount },
    });
  } catch (err) {
    next(err);
  }
});

// ─────────────────────────────────────────────────────────────────────
// PUT /api/events/:id — update an event
// ─────────────────────────────────────────────────────────────────────
router.put('/:id', async (req, res, next) => {
  try {
    const event = await Event.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!event) {
      return res
        .status(404)
        .json({ success: false, message: 'Event not found' });
    }

    res.json({ success: true, data: event });
  } catch (err) {
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map((e) => e.message);
      return res
        .status(400)
        .json({ success: false, message: messages.join(', ') });
    }
    next(err);
  }
});

// ─────────────────────────────────────────────────────────────────────
// DELETE /api/events/:id — delete event and all its registrations
// ─────────────────────────────────────────────────────────────────────
router.delete('/:id', async (req, res, next) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);

    if (!event) {
      return res
        .status(404)
        .json({ success: false, message: 'Event not found' });
    }

    // Cascade-delete all registrations for this event
    await Registration.deleteMany({ eventId: event._id });

    res.json({ success: true, data: event });
  } catch (err) {
    next(err);
  }
});

// ─────────────────────────────────────────────────────────────────────
// POST /api/events/:id/register — register an attendee (name + email)
// ─────────────────────────────────────────────────────────────────────
router.post('/:id/register', async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res
        .status(404)
        .json({ success: false, message: 'Event not found' });
    }

    // Check capacity
    const currentCount = await Registration.countDocuments({
      eventId: event._id,
    });

    if (currentCount >= event.capacity) {
      return res
        .status(400)
        .json({ success: false, message: 'Event is at full capacity' });
    }

    const { name, email } = req.body;

    const registration = await Registration.create({
      eventId: event._id,
      name,
      email,
    });

    res.status(201).json({ success: true, data: registration });
  } catch (err) {
    // Duplicate registration (unique index violation)
    if (err.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'This email is already registered for this event',
      });
    }
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map((e) => e.message);
      return res
        .status(400)
        .json({ success: false, message: messages.join(', ') });
    }
    next(err);
  }
});

// ─────────────────────────────────────────────────────────────────────
// GET /api/events/:id/attendees — list all attendees for an event
// ─────────────────────────────────────────────────────────────────────
router.get('/:id/attendees', async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res
        .status(404)
        .json({ success: false, message: 'Event not found' });
    }

    const attendees = await Registration.find({ eventId: event._id }).sort({
      registeredAt: -1,
    });

    res.json({ success: true, data: attendees });
  } catch (err) {
    next(err);
  }
});

// ─────────────────────────────────────────────────────────────────────
// DELETE /api/events/:id/registrations/:registrationId — cancel a registration
// ─────────────────────────────────────────────────────────────────────
router.delete('/:id/registrations/:registrationId', async (req, res, next) => {
  try {
    const registration = await Registration.findOneAndDelete({
      _id: req.params.registrationId,
      eventId: req.params.id,
    });

    if (!registration) {
      return res
        .status(404)
        .json({ success: false, message: 'Registration not found' });
    }

    res.json({ success: true, data: registration });
  } catch (err) {
    next(err);
  }
});

module.exports = router;