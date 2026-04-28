const express = require('express');
const { aggregate } = require('../services/aggregator');

const router = express.Router();

router.get('/', (req, res) => {
  try {
    const { transactions } = aggregate();
    const { type, assetType, source, showDuplicates, from, to, page = 1, limit = 50 } = req.query;

    let filtered = transactions;

    if (showDuplicates !== 'true') {
      filtered = filtered.filter((t) => !t.isDuplicate);
    }
    if (type) {
      filtered = filtered.filter((t) => t.type === type.toUpperCase());
    }
    if (assetType) {
      filtered = filtered.filter((t) => t.assetType === assetType);
    }
    if (source) {
      filtered = filtered.filter((t) => t.source === source.toUpperCase());
    }
    if (from) {
      const fromDate = new Date(from);
      filtered = filtered.filter((t) => t.date && new Date(t.date) >= fromDate);
    }
    if (to) {
      const toDate = new Date(to);
      filtered = filtered.filter((t) => t.date && new Date(t.date) <= toDate);
    }

    // Sort by date descending
    filtered.sort((a, b) => {
      if (!a.date) return 1;
      if (!b.date) return -1;
      return new Date(b.date) - new Date(a.date);
    });

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const total = filtered.length;
    const paginated = filtered.slice((pageNum - 1) * limitNum, pageNum * limitNum);

    res.json({ total, page: pageNum, limit: limitNum, data: paginated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
