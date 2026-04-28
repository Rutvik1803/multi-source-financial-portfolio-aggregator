const { loadAllData } = require('./dataLoader');
const {
  normalizeOrders,
  normalizeMFCentralTransactions,
  normalizeMFCentralHoldings,
  normalizeAATransactions,
  normalizeAAHoldings,
} = require('./normalizer');
const { deduplicateMFHoldings, deduplicateTransactions } = require('./deduplication');

let _aggregated = null;

function aggregate() {
  if (_aggregated) return _aggregated;

  const { orders, mfCentral, accountAggregator } = loadAllData();

  // 1. Normalize
  const orderTxns = normalizeOrders(orders);
  const mfcTxns = normalizeMFCentralTransactions(mfCentral);
  const mfcHoldings = normalizeMFCentralHoldings(mfCentral);
  const aaTxns = normalizeAATransactions(accountAggregator);
  const { mfHoldings: aaMFHoldings, equityHoldings, depositHoldings } = normalizeAAHoldings(accountAggregator);

  // 2. Deduplicate holdings
  const { uniqueMFHoldings, deduplicationReport: holdingsDedupReport, deduplicatedMFC: dedupMFCHoldings } =
    deduplicateMFHoldings(aaMFHoldings, mfcHoldings);

  // 3. Deduplicate transactions
  const { allTransactions, transactionDedupReport } = deduplicateTransactions(
    aaTxns,
    mfcTxns,
    orderTxns
  );

  // 4. Net worth
  const depositTotal = depositHoldings.reduce((s, d) => s + (d.currentBalance || 0), 0);
  const equityTotal = equityHoldings.reduce((s, e) => s + (e.currentValue || 0), 0);
  const mfTotal = uniqueMFHoldings.reduce((s, h) => s + (h.currentValue || 0), 0);
  const netWorth = depositTotal + equityTotal + mfTotal;

  // 5. Asset allocation
  const assetAllocation = [
    { name: 'Mutual Funds', value: parseFloat(mfTotal.toFixed(2)), color: '#3b82f6' },
    { name: 'Equities', value: parseFloat(equityTotal.toFixed(2)), color: '#10b981' },
    { name: 'Deposits', value: parseFloat(depositTotal.toFixed(2)), color: '#f59e0b' },
  ];

  // 6. Dedup stats
  const totalHoldingDups = holdingsDedupReport.length;
  const totalTxnDups = transactionDedupReport.length;

  _aggregated = {
    summary: {
      netWorth: parseFloat(netWorth.toFixed(2)),
      breakdown: {
        mutualFunds: parseFloat(mfTotal.toFixed(2)),
        equities: parseFloat(equityTotal.toFixed(2)),
        deposits: parseFloat(depositTotal.toFixed(2)),
      },
      counts: {
        mutualFunds: uniqueMFHoldings.length,
        equities: equityHoldings.length,
        deposits: depositHoldings.length,
      },
      assetAllocation,
      deduplicationStats: {
        holdingDuplicatesRemoved: totalHoldingDups,
        transactionDuplicatesRemoved: totalTxnDups,
        totalDuplicatesRemoved: totalHoldingDups + totalTxnDups,
      },
    },
    holdings: {
      mutualFunds: uniqueMFHoldings,
      equities: equityHoldings,
      deposits: depositHoldings,
    },
    transactions: allTransactions,
    deduplicationReport: {
      holdings: holdingsDedupReport,
      transactions: transactionDedupReport,
      rawCounts: {
        orderTransactions: orderTxns.length,
        mfCentralTransactions: mfcTxns.length,
        aaTransactions: aaTxns.length,
        mfCentralHoldings: mfcHoldings.length,
        aaMFHoldings: aaMFHoldings.length,
        uniqueMFHoldings: uniqueMFHoldings.filter((h) => !h.isDuplicate).length,
      },
    },
  };

  return _aggregated;
}

module.exports = { aggregate };
