const express = require('express');
const router = express.Router();
const { Event, Registration } = require('../models');

// GET /api/dashboard
router.get('/', async (req, res, next) => {
  try {
    const [eventStats, registrationStats, categoryBreakdown, upcomingEvents] = await Promise.all([
      Event.aggregate([
        { $group: { _id: null, totalEvents: { $sum: 1 }, totalCapacity: { $sum: '$capacity' } } },
      ]),
      Registration.aggregate([
        { $group: { _id: null, totalRegistrations: { $sum: 1 } } },
      ]),
      Event.aggregate([
        { $lookup: { from: 'registrations', localField: '_id', foreignField: 'eventId', as: 'regs' } },
        { $group: { _id: '$category', eventCount: { $sum: 1 }, totalRegistrations: { $sum: { $size: '$regs' } } } },
        { $sort: { eventCount: -1 } },
      ]),
      Event.countDocuments({ date: { $gte: new Date() } }),
    ]);

    const totals = eventStats[0] || { totalEvents: 0, totalCapacity: 0 };
    const regTotals = registrationStats[0] || { totalRegistrations: 0 };

    res.json({
      success: true,
      data: {
        totalEvents: totals.totalEvents,
        totalCapacity: totals.totalCapacity,
        totalRegistrations: regTotals.totalRegistrations,
        upcomingEvents,
        categoryBreakdown,
      },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
