import { useEffect, useState, useCallback } from 'react';
import { fetchTransactions } from '../services/api';
import type { Transaction, TransactionsResponse } from '../types';

function fmt(n: number | null) {
  if (n == null) return '—';
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(n);
}

function fmtDate(d: string | null) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

const assetLabels: Record<string, string> = {
  mutual_fund: 'Mutual Fund',
  equity: 'Equity',
  deposit: 'Deposit',
};

const sourceColors: Record<string, string> = {
  AA: 'bg-blue-100 text-blue-700',
  MF_CENTRAL: 'bg-purple-100 text-purple-700',
  ORDER: 'bg-gray-100 text-gray-700',
};

export default function Transactions() {
  const [data, setData] = useState<TransactionsResponse | null>(null);
  const [filters, setFilters] = useState({
    type: '',
    assetType: '',
    source: '',
    showDuplicates: false,
    page: 1,
  });
  const [error, setError] = useState('');

  const load = useCallback(() => {
    const params: Record<string, string | number | boolean> = { limit: 50, page: filters.page };
    if (filters.type) params.type = filters.type;
    if (filters.assetType) params.assetType = filters.assetType;
    if (filters.source) params.source = filters.source;
    if (filters.showDuplicates) params.showDuplicates = true;

    fetchTransactions(params)
      .then(setData)
      .catch((e) => setError(e.message));
  }, [filters]);

  useEffect(() => { load(); }, [load]);

  const setFilter = (key: string, value: string | boolean | number) =>
    setFilters((f) => ({ ...f, [key]: value, page: key !== 'page' ? 1 : (value as number) }));

  if (error) return <div className="p-8 text-red-600">Error: {error}</div>;

  const totalPages = data ? Math.ceil(data.total / 50) : 1;

  return (
    <div className="p-8 space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Transaction History</h2>
        <p className="text-sm text-gray-500 mt-1">Unified view across all 3 sources · {data?.total ?? '…'} records</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 bg-white border border-gray-200 rounded-xl p-4">
        <select
          className="text-sm border border-gray-200 rounded-lg px-3 py-1.5"
          value={filters.type}
          onChange={(e) => setFilter('type', e.target.value)}
        >
          <option value="">All Types</option>
          <option value="BUY">BUY</option>
          <option value="SELL">SELL</option>
        </select>
        <select
          className="text-sm border border-gray-200 rounded-lg px-3 py-1.5"
          value={filters.assetType}
          onChange={(e) => setFilter('assetType', e.target.value)}
        >
          <option value="">All Asset Classes</option>
          <option value="mutual_fund">Mutual Fund</option>
          <option value="equity">Equity</option>
          <option value="deposit">Deposit</option>
        </select>
        <select
          className="text-sm border border-gray-200 rounded-lg px-3 py-1.5"
          value={filters.source}
          onChange={(e) => setFilter('source', e.target.value)}
        >
          <option value="">All Sources</option>
          <option value="AA">Account Aggregator</option>
          <option value="MF_CENTRAL">MF Central</option>
          <option value="ORDER">Orders</option>
        </select>
        <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
          <input
            type="checkbox"
            checked={filters.showDuplicates}
            onChange={(e) => setFilter('showDuplicates', e.target.checked)}
            className="rounded"
          />
          Show merged duplicates
        </label>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left px-4 py-3 font-semibold text-gray-600">Date</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-600">Type</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-600">Asset</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-600">Name</th>
              <th className="text-right px-4 py-3 font-semibold text-gray-600">Amount</th>
              <th className="text-right px-4 py-3 font-semibold text-gray-600">Units</th>
              <th className="text-center px-4 py-3 font-semibold text-gray-600">Source</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {(data?.data ?? []).map((txn: Transaction) => (
              <tr key={txn.id} className={txn.isDuplicate ? 'bg-red-50 opacity-60' : 'hover:bg-gray-50'}>
                <td className="px-4 py-2.5 text-gray-500 whitespace-nowrap">{fmtDate(txn.date)}</td>
                <td className="px-4 py-2.5">
                  <span
                    className={`inline-block text-xs font-bold px-2 py-0.5 rounded-full ${
                      txn.type === 'BUY' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {txn.type}
                  </span>
                </td>
                <td className="px-4 py-2.5 text-gray-500 text-xs">{assetLabels[txn.assetType] || txn.assetType}</td>
                <td className="px-4 py-2.5 text-gray-800 max-w-xs truncate" title={txn.name}>{txn.name}</td>
                <td className="px-4 py-2.5 text-right text-gray-700">{fmt(txn.amount)}</td>
                <td className="px-4 py-2.5 text-right text-gray-500">{txn.units != null ? txn.units.toFixed(3) : '—'}</td>
                <td className="px-4 py-2.5 text-center">
                  <span className={`inline-block text-xs font-semibold px-2 py-0.5 rounded-full ${sourceColors[txn.source] || 'bg-gray-100 text-gray-600'}`}>
                    {txn.source === 'MF_CENTRAL' ? 'MF Central' : txn.source}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!data && (
          <div className="p-8 text-center text-gray-400">Loading transactions...</div>
        )}
      </div>

      {/* Pagination */}
      {data && totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-500">
            Page {filters.page} of {totalPages} · {data.total} total records
          </p>
          <div className="flex gap-2">
            <button
              disabled={filters.page === 1}
              onClick={() => setFilter('page', filters.page - 1)}
              className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg disabled:opacity-40 hover:bg-gray-50"
            >
              ← Prev
            </button>
            <button
              disabled={filters.page === totalPages}
              onClick={() => setFilter('page', filters.page + 1)}
              className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg disabled:opacity-40 hover:bg-gray-50"
            >
              Next →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
