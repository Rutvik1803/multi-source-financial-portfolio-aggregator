import { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { fetchSummary } from '../services/api';
import type { PortfolioSummary } from '../types';
import { Link } from 'react-router-dom';

function fmt(n: number) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
}

function pct(part: number, total: number) {
  if (!total) return '0%';
  return ((part / total) * 100).toFixed(1) + '%';
}

export default function Overview() {
  const [summary, setSummary] = useState<PortfolioSummary | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchSummary()
      .then(setSummary)
      .catch((e) => setError(e.message));
  }, []);

  if (error) return <div className="p-8 text-red-600">Error: {error}</div>;
  if (!summary) return <div className="p-8 text-gray-500">Loading...</div>;

  const { netWorth, breakdown, counts, assetAllocation, deduplicationStats } = summary;

  return (
    <div className="p-8 space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Portfolio Overview</h2>
        <p className="text-sm text-gray-500 mt-1">Aggregated across Orders, MF Central & Account Aggregator</p>
      </div>

      {/* Dedup banner */}
      {deduplicationStats.totalDuplicatesRemoved > 0 && (
        <div className="flex items-center justify-between bg-amber-50 border border-amber-200 rounded-lg px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="text-amber-600">⚠</span>
            <span className="text-sm text-amber-800 font-medium">
              {deduplicationStats.totalDuplicatesRemoved} duplicate record{deduplicationStats.totalDuplicatesRemoved !== 1 ? 's' : ''} detected and merged across data sources
            </span>
          </div>
          <Link to="/deduplication" className="text-sm text-amber-700 underline font-medium">
            View Report →
          </Link>
        </div>
      )}

      {/* Net worth card */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
        <p className="text-sm font-medium text-gray-500">Total Net Worth</p>
        <p className="text-4xl font-bold text-gray-900 mt-1">{fmt(netWorth)}</p>
        <div className="mt-4 flex gap-2">
          {assetAllocation.map((item) => (
            <div
              key={item.name}
              className="flex items-center gap-1.5 text-xs text-gray-600 bg-gray-50 rounded-full px-3 py-1"
            >
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
              {item.name}: {pct(item.value, netWorth)}
            </div>
          ))}
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500">Mutual Funds</p>
            <span className="text-blue-600 text-lg">📈</span>
          </div>
          <p className="text-2xl font-bold text-blue-700 mt-2">{fmt(breakdown.mutualFunds)}</p>
          <p className="text-xs text-gray-400 mt-1">{counts.mutualFunds} holdings · {pct(breakdown.mutualFunds, netWorth)}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500">Equities</p>
            <span className="text-green-600 text-lg">💹</span>
          </div>
          <p className="text-2xl font-bold text-green-700 mt-2">{fmt(breakdown.equities)}</p>
          <p className="text-xs text-gray-400 mt-1">{counts.equities} stocks · {pct(breakdown.equities, netWorth)}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500">Deposits</p>
            <span className="text-amber-500 text-lg">🏦</span>
          </div>
          <p className="text-2xl font-bold text-amber-600 mt-2">{fmt(breakdown.deposits)}</p>
          <p className="text-xs text-gray-400 mt-1">{counts.deposits} accounts · {pct(breakdown.deposits, netWorth)}</p>
        </div>
      </div>

      {/* Pie chart */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
        <h3 className="text-base font-semibold text-gray-900 mb-4">Asset Allocation</h3>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={assetAllocation}
              cx="50%"
              cy="50%"
              outerRadius={110}
              dataKey="value"
              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(1)}%`}
            >
              {assetAllocation.map((entry, idx) => (
                <Cell key={idx} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip formatter={(v: number) => fmt(v)} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Dedup stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm text-center">
          <p className="text-3xl font-bold text-gray-900">{deduplicationStats.holdingDuplicatesRemoved}</p>
          <p className="text-sm text-gray-500 mt-1">Duplicate Holdings Removed</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm text-center">
          <p className="text-3xl font-bold text-gray-900">{deduplicationStats.transactionDuplicatesRemoved}</p>
          <p className="text-sm text-gray-500 mt-1">Duplicate Transactions Removed</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm text-center">
          <p className="text-3xl font-bold text-blue-600">{deduplicationStats.totalDuplicatesRemoved}</p>
          <p className="text-sm text-gray-500 mt-1">Total Duplicates Removed</p>
        </div>
      </div>
    </div>
  );
}
