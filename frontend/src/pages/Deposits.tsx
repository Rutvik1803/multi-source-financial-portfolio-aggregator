import { useEffect, useState } from 'react';
import { fetchDeposits } from '../services/api';
import type { DepositHolding } from '../types';

function fmt(n: number) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(n);
}

export default function Deposits() {
  const [deposits, setDeposits] = useState<DepositHolding[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDeposits()
      .then(setDeposits)
      .catch((e) => setError(e.message));
  }, []);

  if (error) return <div className="p-8 text-red-600">Error: {error}</div>;

  const total = deposits.reduce((s, d) => s + d.currentBalance, 0);

  return (
    <div className="p-8 space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Deposit Accounts</h2>
        <p className="text-sm text-gray-500 mt-1">{deposits.length} accounts · Total {fmt(total)}</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {deposits.map((d) => (
          <div key={d.id} className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <span className="text-2xl">🏦</span>
              <span className="text-xs font-semibold bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">
                {d.accountType || 'SAVINGS'}
              </span>
            </div>
            <p className="text-sm font-medium text-gray-500">{d.fipName || 'Bank Account'}</p>
            <p className="font-mono text-sm text-gray-600 mt-0.5">{d.maskedAccNumber || '—'}</p>
            <p className="text-2xl font-bold text-gray-900 mt-3">{fmt(d.currentBalance)}</p>
            {d.branch && <p className="text-xs text-gray-400 mt-1">Branch: {d.branch}</p>}
            {d.ifscCode && <p className="text-xs text-gray-400">IFSC: {d.ifscCode}</p>}
            {d.openingDate && <p className="text-xs text-gray-400">Opened: {d.openingDate}</p>}
          </div>
        ))}
      </div>

      {deposits.length === 0 && (
        <div className="p-8 text-center text-gray-400">Loading deposits...</div>
      )}
    </div>
  );
}
