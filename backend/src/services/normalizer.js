/**
 * Normalizes all 3 data sources into unified transaction and holdings schemas.
 */

function parseMFCentralDate(dateStr) {
  if (!dateStr) return null;
  // Format: "18-DEC-2025"
  const months = {
    JAN: 0, FEB: 1, MAR: 2, APR: 3, MAY: 4, JUN: 5,
    JUL: 6, AUG: 7, SEP: 8, OCT: 9, NOV: 10, DEC: 11,
  };
  const parts = dateStr.toUpperCase().split('-');
  if (parts.length !== 3) return null;
  const day = parseInt(parts[0], 10);
  const month = months[parts[1]];
  const year = parseInt(parts[2], 10);
  if (isNaN(day) || month === undefined || isNaN(year)) return null;
  return new Date(year, month, day);
}

function toDateString(date) {
  if (!date) return null;
  const d = date instanceof Date ? date : new Date(date);
  if (isNaN(d.getTime())) return null;
  return d.toISOString().split('T')[0];
}

// ─── Orders ────────────────────────────────────────────────────────────────

function normalizeOrders(orders) {
  return orders.map((order) => ({
    id: `ORDER_${order.id}`,
    source: 'ORDER',
    type: order.type === 'r' ? 'SELL' : 'BUY',
    assetType: 'mutual_fund',
    name: order.src_scheme_name || order.scheme || 'Unknown Scheme',
    isin: order.order_src_info?.src_isin || null,
    folio: order.folio_num || null,
    amount: parseFloat(order.amount) || 0,
    units: null,
    nav: null,
    date: order.placed_at ? new Date(order.placed_at) : null,
    dateStr: order.placed_at ? toDateString(new Date(order.placed_at)) : null,
    isDuplicate: false,
    duplicateOf: null,
    status: order.status || null,
  }));
}

// ─── MF Central ────────────────────────────────────────────────────────────

function normalizeMFCentralTransactions(mfCentral) {
  const transactions = [];

  for (const userRecord of mfCentral.users || []) {
    const qrData = userRecord.validateQRCode;
    if (!qrData) continue;

    for (const dataBlock of qrData.data || []) {
      for (const txn of dataBlock.dtTransaction || []) {
        const date = parseMFCentralDate(txn.trxnDate);
        transactions.push({
          id: `MFC_${txn.folio}_${txn.isin}_${txn.trxnDate}_${txn.trxnAmount}`,
          source: 'MF_CENTRAL',
          type: txn.trxnSign === '-' ? 'SELL' : 'BUY',
          assetType: 'mutual_fund',
          name: txn.schemeName || 'Unknown Scheme',
          isin: txn.isin || null,
          folio: txn.folio || null,
          amount: parseFloat(txn.trxnAmount) || 0,
          units: parseFloat(txn.trxnUnits) || null,
          nav: parseFloat(txn.purchasePrice) || null,
          date,
          dateStr: toDateString(date),
          amc: txn.amcName || txn.amc || null,
          isDuplicate: false,
          duplicateOf: null,
        });
      }
    }
  }

  return transactions;
}

function normalizeMFCentralHoldings(mfCentral) {
  const holdingsMap = new Map();

  for (const userRecord of mfCentral.users || []) {
    const qrData = userRecord.validateQRCode;
    if (!qrData) continue;

    for (const dataBlock of qrData.data || []) {
      // Build folio → static info map
      const folioInfo = {};
      for (const stat of dataBlock.dtStatic || []) {
        folioInfo[stat.folio] = stat;
      }

      // Aggregate units per ISIN+folio from transactions
      for (const txn of dataBlock.dtTransaction || []) {
        const key = `${txn.isin}_${txn.folio}`;
        if (!holdingsMap.has(key)) {
          holdingsMap.set(key, {
            id: `MFC_HOLDING_${key}`,
            source: 'MF_CENTRAL',
            isin: txn.isin || null,
            folio: txn.folio || null,
            name: txn.schemeName || 'Unknown Scheme',
            amc: txn.amcName || txn.amc || null,
            units: 0,
            nav: parseFloat(txn.purchasePrice) || null,
            currentValue: null,
            isDuplicate: false,
            duplicateOf: null,
          });
        }
        const holding = holdingsMap.get(key);
        const sign = txn.trxnSign === '-' ? -1 : 1;
        holding.units += sign * (parseFloat(txn.trxnUnits) || 0);
        // Keep latest NAV
        const txnNav = parseFloat(txn.purchasePrice);
        if (txnNav && (!holding.nav || txnNav > holding.nav)) {
          holding.nav = txnNav;
        }
      }
    }
  }

  const holdings = Array.from(holdingsMap.values()).filter((h) => h.units > 0.001);
  // Compute approximate current value
  for (const h of holdings) {
    if (h.nav) h.currentValue = parseFloat((h.units * h.nav).toFixed(2));
  }

  return holdings;
}

// ─── Account Aggregator ─────────────────────────────────────────────────────

function normalizeAATransactions(accountAggregator) {
  const transactions = [];

  for (const userRecord of accountAggregator.users || []) {
    for (const account of userRecord.accounts || []) {
      const accountType = account.profile?.[0]?.account_type;

      for (const txn of account.transactions || []) {
        const type = txn.type;
        let normalizedType;
        let assetType;

        if (accountType === 'deposit') {
          normalizedType = type === 'DEBIT' ? 'BUY' : 'SELL';
          assetType = 'deposit';
        } else if (accountType === 'equities') {
          normalizedType = type;
          assetType = 'equity';
        } else if (accountType === 'mutualfunds') {
          normalizedType = type;
          assetType = 'mutual_fund';
        } else {
          continue;
        }

        const rawDate = txn.transactionTimestamp || txn.transactionDateTime || txn.transactionDate || txn.navDate;
        const date = rawDate ? new Date(rawDate) : null;

        const amount =
          assetType === 'deposit'
            ? parseFloat(txn.amount) || 0
            : parseFloat(txn.units || 0) * parseFloat(txn.rate || txn.nav || 0);

        transactions.push({
          id: `AA_${accountType}_${txn.txnId || txn.reference || Math.random()}`,
          source: 'AA',
          type: normalizedType,
          assetType,
          name:
            txn.isinDescription ||
            txn.narration ||
            txn.companyName ||
            'Unknown',
          isin: txn.isin || null,
          folio: account.profile?.[0]?.folioNo || null,
          amount: parseFloat(amount.toFixed(2)),
          units: parseFloat(txn.units) || null,
          nav: parseFloat(txn.nav || txn.rate) || null,
          date,
          dateStr: toDateString(date),
          maskedAccNumber: txn.maskedAccNumber || null,
          narration: txn.narration || null,
          isDuplicate: false,
          duplicateOf: null,
        });
      }
    }
  }

  return transactions;
}

function normalizeAAHoldings(accountAggregator) {
  const mfHoldings = [];
  const equityHoldings = [];
  const depositHoldings = [];

  for (const userRecord of accountAggregator.users || []) {
    for (const account of userRecord.accounts || []) {
      const profile = account.profile?.[0] || {};
      const accountType = profile.account_type;
      const summary = account.summary;

      if (accountType === 'mutualfunds') {
        const items = Array.isArray(summary) ? summary : [];
        for (const item of items) {
          mfHoldings.push({
            id: `AA_MF_${item.isin}_${item.folioNo || item.maskedFolioNo}`,
            source: 'AA',
            isin: item.isin || null,
            folio: item.folioNo || item.maskedFolioNo || null,
            name: item.isinDescription || 'Unknown Fund',
            amc: item.amc || null,
            units: parseFloat(item.closingUnits) || 0,
            nav: parseFloat(item.nav) || null,
            currentValue: parseFloat(item.currentValue) || null,
            costValue: parseFloat(item.costValue) || null,
            registrar: item.registrar || null,
            isDuplicate: false,
            duplicateOf: null,
          });
        }
      } else if (accountType === 'equities') {
        const items = Array.isArray(summary) ? summary : [];
        for (const item of items) {
          equityHoldings.push({
            id: `AA_EQ_${item.isin}_${item.maskedAccNumber}`,
            source: 'AA',
            isin: item.isin || null,
            name: item.issuerName || item.isinDescription || 'Unknown',
            units: parseFloat(item.units) || 0,
            lastTradedPrice: parseFloat(item.lastTradedPrice) || null,
            currentValue: parseFloat(item.currentValue) || null,
            maskedAccNumber: item.maskedAccNumber || null,
          });
        }
      } else if (accountType === 'deposit') {
        const dep = Array.isArray(summary) ? summary[0] : summary;
        if (dep) {
          depositHoldings.push({
            id: `AA_DEP_${dep.maskedAccNumber || dep.linkedAccRef}`,
            source: 'AA',
            maskedAccNumber: dep.maskedAccNumber || null,
            accountType: dep.type || dep.account_type || null,
            currentBalance: parseFloat(dep.currentBalance) || 0,
            branch: dep.branch || null,
            fipName: dep.fipName || null,
            ifscCode: dep.ifscCode || null,
            openingDate: dep.openingDate || null,
          });
        }
      }
    }
  }

  return { mfHoldings, equityHoldings, depositHoldings };
}

module.exports = {
  normalizeOrders,
  normalizeMFCentralTransactions,
  normalizeMFCentralHoldings,
  normalizeAATransactions,
  normalizeAAHoldings,
};
