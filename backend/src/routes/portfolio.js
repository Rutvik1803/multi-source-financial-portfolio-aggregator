const express = require('express');
const { aggregate } = require('../services/aggregator');

const router = express.Router();

router.get('/summary', (req, res) => {
  try {
    const { summary } = aggregate();
    res.json(summary);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
