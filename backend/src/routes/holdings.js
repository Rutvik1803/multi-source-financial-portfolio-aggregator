const express = require('express');
const { aggregate } = require('../services/aggregator');

const router = express.Router();

router.get('/mutual-funds', (req, res) => {
  try {
    const { holdings } = aggregate();
    res.json(holdings.mutualFunds);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/equities', (req, res) => {
  try {
    const { holdings } = aggregate();
    res.json(holdings.equities);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/deposits', (req, res) => {
  try {
    const { holdings } = aggregate();
    res.json(holdings.deposits);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
