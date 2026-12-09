import { lazy, Suspense, useEffect, useState } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import Sidebar from './components/Sidebar'
import BottomNav from './components/BottomNav'
import { ToastProvider } from './components/Toast'
import { useAppStore } from './store/appStore'
import LoginPage from './pages/LoginPage'
import SplashScreen from './components/SplashScreen'
import DemoModeEngine from './components/DemoModeEngine'

// Route-level code splitting
const DashboardPage     = lazy(() => import('./pages/dashboard/DashboardPage'))
const AccountMasterPage = lazy(() => import('./pages/accountmaster/AccountMasterPage'))
const TransactionPage   = lazy(() => import('./pages/transaction/TransactionPage'))
const SalaryPage        = lazy(() => import('./pages/salary/SalaryPage'))
const PettyCashPage     = lazy(() => import('./pages/pettycash/PettyCashPage'))
const PLPage            = lazy(() => import('./pages/pl/PLPage'))
const SettingsPage      = lazy(() => import('./pages/SettingsPage'))
const AdminPage         = lazy(() => import('./pages/admin/AdminPage'))

function PageSkeleton() {
  return (
    <div className="space-y-5 p-6">
      <div className="h-8 w-48 skeleton rounded-xl" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[...Array(4)].map((_,i) => <div key={i} className="h-28 skeleton rounded-[var(--radius-lg)]"/>)}
      </div>
      <div className="h-64 skeleton rounded-[var(--radius-lg)]"/>
    </div>
  )
}

function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
    >
      {children}
    </motion.div>
  )
}

function AppShell() {
  const location = useLocation()

  return (
    <div className="flex min-h-dvh bg-[var(--color-page-bg)]">
      <Sidebar />

      <main className="flex-1 overflow-auto min-h-dvh
        pt-14 md:pt-0
        pb-20 md:pb-0">
        <div className="max-w-[1600px] mx-auto px-3 sm:px-4 md:px-6 py-4 md:py-6">
          <AnimatePresence mode="wait">
            <Suspense fallback={<PageSkeleton />}>
              <Routes location={location} key={location.pathname}>
                <Route path="/" element={<PageTransition><DashboardPage /></PageTransition>} />
                <Route path="/account-master/*" element={<PageTransition><AccountMasterPage /></PageTransition>} />
                <Route path="/transaction/*"    element={<PageTransition><TransactionPage /></PageTransition>} />
                <Route path="/salary"           element={<PageTransition><SalaryPage /></PageTransition>} />
                <Route path="/petty-cash"       element={<PageTransition><PettyCashPage /></PageTransition>} />
                <Route path="/pl"               element={<PageTransition><PLPage /></PageTransition>} />
                <Route path="/settings"         element={<PageTransition><SettingsPage /></PageTransition>} />
                <Route path="/admin/*"          element={<PageTransition><AdminPage /></PageTransition>} />
              </Routes>
            </Suspense>
          </AnimatePresence>
        </div>
      </main>

      {/* Mobile bottom navigation */}
      <BottomNav />
    </div>
  )
}

export default function App() {
  const { loggedIn, darkMode } = useAppStore()
  const [splashDone, setSplashDone] = useState(() => sessionStorage.getItem('splashDone') === '1')

  // Apply dark mode class to <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode)
  }, [darkMode])

  const handleSplashDone = () => {
    sessionStorage.setItem('splashDone', '1')
    setSplashDone(true)
  }

  return (
    <ToastProvider>
      {!splashDone && <SplashScreen onDone={handleSplashDone} />}
      <DemoModeEngine />
      {loggedIn ? <AppShell /> : <LoginPage />}
    </ToastProvider>
  )
}
