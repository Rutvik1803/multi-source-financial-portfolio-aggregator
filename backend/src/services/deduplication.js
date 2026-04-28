/**
 * Deduplication engine.
 * Rule: Account Aggregator (AA) takes precedence over MF Central and Orders.
 *
 * Holdings dedup:  match by ISIN (+ folio when both non-null)
 * Transaction dedup: match by ISIN + dateStr + units (rounded to 3dp)
 */

function normalizeUnits(units) {
  if (units == null) return null;
  return Math.round(parseFloat(units) * 1000) / 1000;
}

// ─── Holdings Deduplication ─────────────────────────────────────────────────
// AA MF holdings take precedence. MF Central holdings with ISINs already in AA
// are marked as duplicates.
function deduplicateMFHoldings(aaMFHoldings, mfcHoldings) {
  const report = [];

  // Build a set of AA ISIN keys (ISIN only — folio in AA may be masked)
  const aaISINs = new Set(aaMFHoldings.map((h) => h.isin).filter(Boolean));

  const deduplicatedMFC = mfcHoldings.map((mfcH) => {
    if (mfcH.isin && aaISINs.has(mfcH.isin)) {
      const aaMatch = aaMFHoldings.find((h) => h.isin === mfcH.isin);
      report.push({
        isin: mfcH.isin,
        folio: mfcH.folio,
        name: mfcH.name,
        foundIn: ['MF_CENTRAL', 'AA'],
        keptSource: 'AA',
        discardedSource: 'MF_CENTRAL',
        reason: 'Same ISIN found in both MF Central and Account Aggregator. AA takes precedence.',
        aaId: aaMatch?.id,
        mfcId: mfcH.id,
      });
      return { ...mfcH, isDuplicate: true, duplicateOf: aaMatch?.id };
    }
    return mfcH;
  });

  const uniqueMFHoldings = [
    ...aaMFHoldings,
    ...deduplicatedMFC.filter((h) => !h.isDuplicate),
  ];

  return { uniqueMFHoldings, deduplicationReport: report, deduplicatedMFC };
}

// ─── Transaction Deduplication ──────────────────────────────────────────────
// Among MF transactions from AA and MF Central, deduplicate by ISIN + date + units.
// Among Orders and MF Central, deduplicate by ISIN + date.
function deduplicateTransactions(aaTransactions, mfcTransactions, orderTransactions) {
  const report = [];

  // Build lookup from AA MF transactions
  const aaMFTxnKeys = new Map();
  for (const txn of aaTransactions.filter((t) => t.assetType === 'mutual_fund')) {
    const key = `${txn.isin}_${txn.dateStr}_${normalizeUnits(txn.units)}`;
    if (txn.isin && txn.dateStr) aaMFTxnKeys.set(key, txn);
  }

  // Also key by ISIN+date (looser match for order dedup)
  const aaMFDateKeys = new Map();
  for (const txn of aaTransactions.filter((t) => t.assetType === 'mutual_fund')) {
    const key = `${txn.isin}_${txn.dateStr}`;
    if (txn.isin && txn.dateStr) aaMFDateKeys.set(key, txn);
  }

  // Deduplicate MF Central transactions against AA
  const deduplicatedMFC = mfcTransactions.map((txn) => {
    const key = `${txn.isin}_${txn.dateStr}_${normalizeUnits(txn.units)}`;
    if (txn.isin && txn.dateStr && aaMFTxnKeys.has(key)) {
      const aaMatch = aaMFTxnKeys.get(key);
      report.push({
        type: 'transaction',
        isin: txn.isin,
        date: txn.dateStr,
        units: txn.units,
        name: txn.name,
        foundIn: ['MF_CENTRAL', 'AA'],
        keptSource: 'AA',
        discardedSource: 'MF_CENTRAL',
        reason: 'Same ISIN + date + units found in both sources. AA takes precedence.',
        aaId: aaMatch.id,
        mfcId: txn.id,
      });
      return { ...txn, isDuplicate: true, duplicateOf: aaMatch.id };
    }
    return txn;
  });

  // Deduplicate Orders against AA and MF Central
  const mfcDateKeys = new Map();
  for (const txn of mfcTransactions) {
    const key = `${txn.isin}_${txn.dateStr}`;
    if (txn.isin && txn.dateStr) mfcDateKeys.set(key, txn);
  }

  const deduplicatedOrders = orderTransactions.map((order) => {
    const key = `${order.isin}_${order.dateStr}`;
    if (order.isin && order.dateStr) {
      if (aaMFDateKeys.has(key)) {
        const aaMatch = aaMFDateKeys.get(key);
        report.push({
          type: 'transaction',
          isin: order.isin,
          date: order.dateStr,
          name: order.name,
          foundIn: ['ORDER', 'AA'],
          keptSource: 'AA',
          discardedSource: 'ORDER',
          reason: 'Order matched by ISIN + date in Account Aggregator. AA takes precedence.',
          aaId: aaMatch.id,
          mfcId: order.id,
        });
        return { ...order, isDuplicate: true, duplicateOf: aaMatch.id };
      }
      if (mfcDateKeys.has(key)) {
        const mfcMatch = mfcDateKeys.get(key);
        report.push({
          type: 'transaction',
          isin: order.isin,
          date: order.dateStr,
          name: order.name,
          foundIn: ['ORDER', 'MF_CENTRAL'],
          keptSource: 'MF_CENTRAL',
          discardedSource: 'ORDER',
          reason: 'Order matched by ISIN + date in MF Central. MF Central takes precedence.',
          aaId: null,
          mfcId: mfcMatch.id,
        });
        return { ...order, isDuplicate: true, duplicateOf: mfcMatch.id };
      }
    }
    return order;
  });

  const allTransactions = [
    ...aaTransactions,
    ...deduplicatedMFC,
    ...deduplicatedOrders,
  ];

  return { allTransactions, deduplicatedMFC, deduplicatedOrders, transactionDedupReport: report };
}

module.exports = { deduplicateMFHoldings, deduplicateTransactions };
