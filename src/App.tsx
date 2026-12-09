import { Routes, Route } from 'react-router-dom'
import Sidebar from './components/Sidebar'
import { ToastProvider } from './components/Toast'
import DashboardPage from './pages/dashboard/DashboardPage'
import AccountMasterPage from './pages/accountmaster/AccountMasterPage'
import TransactionPage from './pages/transaction/TransactionPage'
import SalaryPage from './pages/salary/SalaryPage'
import PettyCashPage from './pages/pettycash/PettyCashPage'
import PLPage from './pages/pl/PLPage'
import SettingsPage from './pages/SettingsPage'

export default function App() {
  return (
    <ToastProvider>
      <div className="flex min-h-screen bg-surface">
        <Sidebar />
        <main className="flex-1 overflow-auto min-h-screen pt-14 md:pt-0">
          <div className="max-w-screen-xl mx-auto p-3 sm:p-4 md:p-6 pb-8">
            <Routes>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/account-master/*" element={<AccountMasterPage />} />
              <Route path="/transaction/*" element={<TransactionPage />} />
              <Route path="/salary" element={<SalaryPage />} />
              <Route path="/petty-cash" element={<PettyCashPage />} />
              <Route path="/pl" element={<PLPage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Routes>
          </div>
        </main>
      </div>
    </ToastProvider>
  )
}
