import { NavLink } from 'react-router-dom';

const nav = [
  { to: '/', label: 'Overview', icon: '📊' },
  { to: '/mutual-funds', label: 'Mutual Funds', icon: '📈' },
  { to: '/equities', label: 'Equities', icon: '💹' },
  { to: '/deposits', label: 'Deposits', icon: '🏦' },
  { to: '/transactions', label: 'Transactions', icon: '🔄' },
  { to: '/deduplication', label: 'Dedup Report', icon: '🔍' },
];

export default function Sidebar() {
  return (
    <aside className="w-56 min-h-screen bg-white border-r border-gray-200 flex flex-col">
      <div className="px-6 py-5 border-b border-gray-200">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Portfolio</p>
        <h1 className="text-lg font-bold text-gray-900 mt-0.5">Aggregator</h1>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {nav.map(({ to, label, icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`
            }
          >
            <span className="text-base">{icon}</span>
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="px-6 py-4 border-t border-gray-200">
        <p className="text-xs text-gray-400">3 data sources aggregated</p>
      </div>
    </aside>
  );
}
