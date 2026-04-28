import axios from 'axios';
import type {
  PortfolioSummary,
  MFHolding,
  EquityHolding,
  DepositHolding,
  TransactionsResponse,
  DeduplicationReport,
} from '../types';

const api = axios.create({ baseURL: '/api' });

export const fetchSummary = (): Promise<PortfolioSummary> =>
  api.get<PortfolioSummary>('/portfolio/summary').then((r) => r.data);

export const fetchMFHoldings = (): Promise<MFHolding[]> =>
  api.get<MFHolding[]>('/holdings/mutual-funds').then((r) => r.data);

export const fetchEquities = (): Promise<EquityHolding[]> =>
  api.get<EquityHolding[]>('/holdings/equities').then((r) => r.data);

export const fetchDeposits = (): Promise<DepositHolding[]> =>
  api.get<DepositHolding[]>('/holdings/deposits').then((r) => r.data);

export const fetchTransactions = (params: Record<string, string | number | boolean>): Promise<TransactionsResponse> =>
  api.get<TransactionsResponse>('/transactions', { params }).then((r) => r.data);

export const fetchDeduplicationReport = (): Promise<DeduplicationReport> =>
  api.get<DeduplicationReport>('/deduplication/report').then((r) => r.data);
