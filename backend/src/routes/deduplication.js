const express = require('express');
const { aggregate } = require('../services/aggregator');

const router = express.Router();

router.get('/report', (req, res) => {
  try {
    const { deduplicationReport } = aggregate();
    res.json(deduplicationReport);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
