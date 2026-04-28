const express = require('express');
const cors = require('cors');

const portfolioRouter = require('./routes/portfolio');
const holdingsRouter = require('./routes/holdings');
const transactionsRouter = require('./routes/transactions');
const deduplicationRouter = require('./routes/deduplication');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.use('/api/portfolio', portfolioRouter);
app.use('/api/holdings', holdingsRouter);
app.use('/api/transactions', transactionsRouter);
app.use('/api/deduplication', deduplicationRouter);

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
