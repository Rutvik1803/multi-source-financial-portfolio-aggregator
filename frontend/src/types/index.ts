export interface AssetAllocationItem {
  name: string;
  value: number;
  color: string;
}

export interface DeduplicationStats {
  holdingDuplicatesRemoved: number;
  transactionDuplicatesRemoved: number;
  totalDuplicatesRemoved: number;
}

export interface PortfolioSummary {
  netWorth: number;
  breakdown: {
    mutualFunds: number;
    equities: number;
    deposits: number;
  };
  counts: {
    mutualFunds: number;
    equities: number;
    deposits: number;
  };
  assetAllocation: AssetAllocationItem[];
  deduplicationStats: DeduplicationStats;
}

export interface MFHolding {
  id: string;
  source: 'AA' | 'MF_CENTRAL';
  isin: string | null;
  folio: string | null;
  name: string;
  amc: string | null;
  units: number;
  nav: number | null;
  currentValue: number | null;
  costValue: number | null;
  registrar: string | null;
  isDuplicate: boolean;
  duplicateOf: string | null;
}

export interface EquityHolding {
  id: string;
  source: 'AA';
  isin: string | null;
  name: string;
  units: number;
  lastTradedPrice: number | null;
  currentValue: number | null;
  maskedAccNumber: string | null;
}

export interface DepositHolding {
  id: string;
  source: 'AA';
  maskedAccNumber: string | null;
  accountType: string | null;
  currentBalance: number;
  branch: string | null;
  fipName: string | null;
  ifscCode: string | null;
  openingDate: string | null;
}

export interface Transaction {
  id: string;
  source: 'ORDER' | 'MF_CENTRAL' | 'AA';
  type: 'BUY' | 'SELL';
  assetType: 'mutual_fund' | 'equity' | 'deposit';
  name: string;
  isin: string | null;
  folio: string | null;
  amount: number;
  units: number | null;
  nav: number | null;
  date: string | null;
  dateStr: string | null;
  isDuplicate: boolean;
  duplicateOf: string | null;
}

export interface TransactionsResponse {
  total: number;
  page: number;
  limit: number;
  data: Transaction[];
}

export interface DedupHoldingRecord {
  isin: string;
  folio: string | null;
  name: string;
  foundIn: string[];
  keptSource: string;
  discardedSource: string;
  reason: string;
  aaId: string | null;
  mfcId: string;
}

export interface DedupTxnRecord {
  type: string;
  isin: string;
  date: string;
  units?: number;
  name: string;
  foundIn: string[];
  keptSource: string;
  discardedSource: string;
  reason: string;
  aaId: string | null;
  mfcId: string;
}

export interface DeduplicationReport {
  holdings: DedupHoldingRecord[];
  transactions: DedupTxnRecord[];
  rawCounts: {
    orderTransactions: number;
    mfCentralTransactions: number;
    aaTransactions: number;
    mfCentralHoldings: number;
    aaMFHoldings: number;
    uniqueMFHoldings: number;
  };
}
