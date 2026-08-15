const express = require('express');
const router = express.Router();

// ─────────────────────────────────────────────────────────────────────
// GET /api/health — simple health check
// ─────────────────────────────────────────────────────────────────────
router.get('/', (req, res) => {
  res.json({ success: true });
});

module.exports = router;
