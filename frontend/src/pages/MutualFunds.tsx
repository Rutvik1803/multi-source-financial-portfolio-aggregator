import { useEffect, useState } from 'react';
import { fetchMFHoldings } from '../services/api';
import type { MFHolding } from '../types';

function fmt(n: number | null) {
  if (n == null) return '—';
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(n);
}

export default function MutualFunds() {
  const [holdings, setHoldings] = useState<MFHolding[]>([]);
  const [error, setError] = useState('');
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    fetchMFHoldings()
      .then(setHoldings)
      .catch((e) => setError(e.message));
  }, []);

  if (error) return <div className="p-8 text-red-600">Error: {error}</div>;

  const unique = holdings.filter((h) => !h.isDuplicate);
  const dupes = holdings.filter((h) => h.isDuplicate);
  const shown = showAll ? holdings : unique;

  const totalValue = unique.reduce((s, h) => s + (h.currentValue || 0), 0);

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Mutual Fund Holdings</h2>
          <p className="text-sm text-gray-500 mt-1">{unique.length} unique holdings · Total {fmt(totalValue)}</p>
        </div>
        {dupes.length > 0 && (
          <button
            onClick={() => setShowAll((v) => !v)}
            className="text-sm px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            {showAll ? 'Hide' : 'Show'} {dupes.length} merged duplicate{dupes.length !== 1 ? 's' : ''}
          </button>
        )}
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left px-4 py-3 font-semibold text-gray-600">Scheme</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-600">ISIN</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-600">Folio</th>
              <th className="text-right px-4 py-3 font-semibold text-gray-600">Units</th>
              <th className="text-right px-4 py-3 font-semibold text-gray-600">NAV</th>
              <th className="text-right px-4 py-3 font-semibold text-gray-600">Current Value</th>
              <th className="text-center px-4 py-3 font-semibold text-gray-600">Source</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {shown.map((h) => (
              <tr
                key={h.id}
                className={h.isDuplicate ? 'bg-red-50 opacity-60' : 'hover:bg-gray-50'}
                title={h.isDuplicate ? `Duplicate of ${h.duplicateOf} — AA record used` : ''}
              >
                <td className="px-4 py-3 font-medium text-gray-900 max-w-xs truncate">
                  {h.name}
                  {h.isDuplicate && (
                    <span className="ml-2 text-xs text-red-500 font-normal">(merged)</span>
                  )}
                </td>
                <td className="px-4 py-3 text-gray-500 font-mono text-xs">{h.isin || '—'}</td>
                <td className="px-4 py-3 text-gray-500 text-xs">{h.folio || '—'}</td>
                <td className="px-4 py-3 text-right text-gray-700">{h.units.toFixed(3)}</td>
                <td className="px-4 py-3 text-right text-gray-700">{fmt(h.nav)}</td>
                <td className="px-4 py-3 text-right font-semibold text-gray-900">{fmt(h.currentValue)}</td>
                <td className="px-4 py-3 text-center">
                  <span
                    className={`inline-block text-xs font-semibold px-2 py-0.5 rounded-full ${
                      h.source === 'AA'
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-purple-100 text-purple-700'
                    }`}
                  >
                    {h.source === 'AA' ? 'AA' : 'MF Central'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {shown.length === 0 && (
          <div className="p-8 text-center text-gray-400">Loading holdings...</div>
        )}
      </div>
    </div>
  );
}
