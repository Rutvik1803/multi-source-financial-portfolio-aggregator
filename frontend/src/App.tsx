import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Overview from './pages/Overview';
import MutualFunds from './pages/MutualFunds';
import Equities from './pages/Equities';
import Deposits from './pages/Deposits';
import Transactions from './pages/Transactions';
import DeduplicationReport from './pages/DeduplicationReport';

export default function App() {
  return (
    <BrowserRouter>
      <div className="flex min-h-screen">
        <Sidebar />
        <main className="flex-1 overflow-auto">
          <Routes>
            <Route path="/" element={<Overview />} />
            <Route path="/mutual-funds" element={<MutualFunds />} />
            <Route path="/equities" element={<Equities />} />
            <Route path="/deposits" element={<Deposits />} />
            <Route path="/transactions" element={<Transactions />} />
            <Route path="/deduplication" element={<DeduplicationReport />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
