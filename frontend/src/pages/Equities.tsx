import { useEffect, useState } from 'react';
import { fetchEquities } from '../services/api';
import type { EquityHolding } from '../types';

function fmt(n: number | null) {
  if (n == null) return '—';
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(n);
}

export default function Equities() {
  const [holdings, setHoldings] = useState<EquityHolding[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchEquities()
      .then(setHoldings)
      .catch((e) => setError(e.message));
  }, []);

  if (error) return <div className="p-8 text-red-600">Error: {error}</div>;

  const totalValue = holdings.reduce((s, h) => s + (h.currentValue || 0), 0);

  return (
    <div className="p-8 space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Equity Holdings</h2>
        <p className="text-sm text-gray-500 mt-1">{holdings.length} stocks · Total {fmt(totalValue)}</p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left px-4 py-3 font-semibold text-gray-600">Company</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-600">ISIN</th>
              <th className="text-right px-4 py-3 font-semibold text-gray-600">Units</th>
              <th className="text-right px-4 py-3 font-semibold text-gray-600">LTP</th>
              <th className="text-right px-4 py-3 font-semibold text-gray-600">Current Value</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {holdings.map((h) => (
              <tr key={h.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-900">{h.name}</td>
                <td className="px-4 py-3 text-gray-500 font-mono text-xs">{h.isin || '—'}</td>
                <td className="px-4 py-3 text-right text-gray-700">{h.units}</td>
                <td className="px-4 py-3 text-right text-gray-700">{fmt(h.lastTradedPrice)}</td>
                <td className="px-4 py-3 text-right font-semibold text-gray-900">{fmt(h.currentValue)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {holdings.length === 0 && (
          <div className="p-8 text-center text-gray-400">Loading holdings...</div>
        )}
      </div>
    </div>
  );
}
