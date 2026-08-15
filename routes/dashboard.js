const express = require('express');
const router = express.Router();
const { Event, Registration } = require('../models');

// ─────────────────────────────────────────────────────────────────────
// GET /api/dashboard — return platform-wide stats via aggregation
// ─────────────────────────────────────────────────────────────────────
router.get('/', async (req, res, next) => {
  try {
    // Run all aggregations in parallel for efficiency
    const [eventStats, registrationStats, categoryBreakdown, upcomingEvents] =
      await Promise.all([
        // 1. Total events + total capacity
        Event.aggregate([
          {
            $group: {
              _id: null,
              totalEvents: { $sum: 1 },
              totalCapacity: { $sum: '$capacity' },
            },
          },
        ]),

        // 2. Total registrations
        Registration.aggregate([
          {
            $group: {
              _id: null,
              totalRegistrations: { $sum: 1 },
            },
          },
        ]),

        // 3. Events grouped by category (with registration counts)
        Event.aggregate([
          {
            $lookup: {
              from: 'registrations',
              localField: '_id',
              foreignField: 'eventId',
              as: 'regs',
            },
          },
          {
            $group: {
              _id: '$category',
              eventCount: { $sum: 1 },
              totalRegistrations: { $sum: { $size: '$regs' } },
            },
          },
          { $sort: { eventCount: -1 } },
        ]),

        // 4. Upcoming events count (date >= now)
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
