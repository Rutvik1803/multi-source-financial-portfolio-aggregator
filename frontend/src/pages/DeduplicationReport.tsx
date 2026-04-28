import { useEffect, useState } from 'react';
import { fetchDeduplicationReport } from '../services/api';
import type { DeduplicationReport } from '../types';

export default function DeduplicationReportPage() {
  const [report, setReport] = useState<DeduplicationReport | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDeduplicationReport()
      .then(setReport)
      .catch((e) => setError(e.message));
  }, []);

  if (error) return <div className="p-8 text-red-600">Error: {error}</div>;
  if (!report) return <div className="p-8 text-gray-500">Loading...</div>;

  const { holdings, transactions, rawCounts } = report;

  return (
    <div className="p-8 space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Deduplication Report</h2>
        <p className="text-sm text-gray-500 mt-1">Evidence of how overlapping records across sources were merged</p>
      </div>

      {/* Raw counts */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Order Transactions', value: rawCounts.orderTransactions, color: 'text-gray-700' },
          { label: 'MF Central Transactions', value: rawCounts.mfCentralTransactions, color: 'text-purple-700' },
          { label: 'AA Transactions', value: rawCounts.aaTransactions, color: 'text-blue-700' },
          { label: 'MF Central Holdings', value: rawCounts.mfCentralHoldings, color: 'text-purple-700' },
          { label: 'AA MF Holdings', value: rawCounts.aaMFHoldings, color: 'text-blue-700' },
          { label: 'Unique MF Holdings (after dedup)', value: rawCounts.uniqueMFHoldings, color: 'text-green-700' },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
            <p className={`text-2xl font-bold ${color}`}>{value}</p>
            <p className="text-sm text-gray-500 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Holdings duplicates */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-200">
          <h3 className="font-semibold text-gray-900">Duplicate Holdings Merged ({holdings.length})</h3>
          <p className="text-sm text-gray-500 mt-0.5">
            Same ISIN found in both MF Central and Account Aggregator — AA record kept
          </p>
        </div>
        {holdings.length === 0 ? (
          <div className="p-6 text-sm text-gray-400">No duplicate holdings detected.</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">Scheme Name</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">ISIN</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">Folio (MF Central)</th>
                <th className="text-center px-4 py-3 font-semibold text-gray-600">Found In</th>
                <th className="text-center px-4 py-3 font-semibold text-gray-600">Kept</th>
                <th className="text-center px-4 py-3 font-semibold text-gray-600">Discarded</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">Reason</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {holdings.map((h, i) => (
                <tr key={i} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">{h.name}</td>
                  <td className="px-4 py-3 font-mono text-xs text-gray-500">{h.isin}</td>
                  <td className="px-4 py-3 text-xs text-gray-500">{h.folio || '—'}</td>
                  <td className="px-4 py-3 text-center">
                    <div className="flex justify-center gap-1">
                      {h.foundIn.map((s) => (
                        <span key={s} className="text-xs px-1.5 py-0.5 rounded bg-gray-100 text-gray-700">{s}</span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-green-100 text-green-700">
                      {h.keptSource}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-red-100 text-red-700">
                      {h.discardedSource}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-500">{h.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Transaction duplicates */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-200">
          <h3 className="font-semibold text-gray-900">Duplicate Transactions Merged ({transactions.length})</h3>
          <p className="text-sm text-gray-500 mt-0.5">
            Matched by ISIN + date + units across sources
          </p>
        </div>
        {transactions.length === 0 ? (
          <div className="p-6 text-sm text-gray-400">No duplicate transactions detected.</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">Name</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">ISIN</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">Date</th>
                <th className="text-center px-4 py-3 font-semibold text-gray-600">Found In</th>
                <th className="text-center px-4 py-3 font-semibold text-gray-600">Kept</th>
                <th className="text-center px-4 py-3 font-semibold text-gray-600">Discarded</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {transactions.map((t, i) => (
                <tr key={i} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">{t.name}</td>
                  <td className="px-4 py-3 font-mono text-xs text-gray-500">{t.isin}</td>
                  <td className="px-4 py-3 text-xs text-gray-500">{t.date}</td>
                  <td className="px-4 py-3 text-center">
                    <div className="flex justify-center gap-1">
                      {t.foundIn.map((s) => (
                        <span key={s} className="text-xs px-1.5 py-0.5 rounded bg-gray-100 text-gray-700">{s}</span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-green-100 text-green-700">
                      {t.keptSource}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-red-100 text-red-700">
                      {t.discardedSource}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Dedup strategy */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-5">
        <h3 className="font-semibold text-blue-900 mb-2">Deduplication Strategy</h3>
        <ul className="text-sm text-blue-800 space-y-1.5 list-disc list-inside">
          <li><strong>Holdings:</strong> If the same ISIN appears in both MF Central and Account Aggregator, the AA record is kept and the MF Central record is discarded.</li>
          <li><strong>Transactions:</strong> Matched by ISIN + date + units (rounded to 3dp). AA takes precedence over MF Central; MF Central takes precedence over Orders.</li>
          <li><strong>Deposits & Equities:</strong> Sourced exclusively from Account Aggregator — no cross-source overlap possible.</li>
          <li><strong>Net Worth:</strong> Calculated only from unique (non-duplicate) holdings to prevent double-counting.</li>
        </ul>
      </div>
    </div>
  );
}
