import TopBar from '@/components/TopBar'
import { useAppStore } from '@/store/appStore'
import { useToast } from '@/components/Toast'
import { RotateCcw, Shield } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import Card from '@/components/ui/Card'

export default function SettingsPage() {
  const { resetToSeed, toggleDarkMode, darkMode, currentUser } = useAppStore()
  const { toast } = useToast()
  const navigate = useNavigate()

  return (
    <div>
      <TopBar title="Settings" />
      <div className="max-w-lg space-y-4">
        <Card>
          <h2 className="text-base font-bold text-[var(--color-text)] mb-1" style={{ fontFamily: 'var(--font-heading)' }}>
            Appearance
          </h2>
          <p className="text-sm text-[var(--color-muted)] mb-4">Toggle dark mode for a low-light experience.</p>
          <button onClick={toggleDarkMode}
            className="px-4 py-2.5 text-sm font-semibold border border-[var(--color-border)] rounded-xl hover:bg-[var(--color-border)] transition-colors text-[var(--color-text)]">
            {darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          </button>
        </Card>

        {currentUser.role === 'admin' && (
          <Card>
            <h2 className="text-base font-bold text-[var(--color-text)] mb-1" style={{ fontFamily: 'var(--font-heading)' }}>
              Admin Settings
            </h2>
            <p className="text-sm text-[var(--color-muted)] mb-4">Manage businesses, branches, categories, branding, users and data.</p>
            <button onClick={() => navigate('/admin')}
              className="flex items-center gap-2 px-4 py-2.5 bg-[var(--color-brand)] text-white text-sm font-semibold rounded-xl hover:bg-[var(--color-brand-dark)] transition-colors">
              <Shield size={15}/> Open Admin Settings
            </button>
          </Card>
        )}

        <Card>
          <h2 className="text-base font-bold text-[var(--color-text)] mb-1" style={{ fontFamily: 'var(--font-heading)' }}>
            Reset Demo Data
          </h2>
          <p className="text-sm text-[var(--color-muted)] mb-4">Restore all data to the original seed dataset. All edits will be lost.</p>
          <button
            onClick={() => { resetToSeed(); toast('Demo data reset.', 'info') }}
            className="flex items-center gap-2 px-4 py-2.5 bg-red-600 text-white text-sm font-semibold rounded-xl hover:bg-red-700 transition-colors active:scale-[0.98]"
          >
            <RotateCcw size={15}/> Reset Demo Data
          </button>
        </Card>

        <Card>
          <h2 className="text-base font-bold text-[var(--color-text)] mb-1" style={{ fontFamily: 'var(--font-heading)' }}>About</h2>
          <p className="text-sm text-[var(--color-muted)]">
            Tapout Fitness Accounts — client-side demo. All data lives in <code className="bg-[var(--color-border)] px-1 rounded text-xs">localStorage</code>.
            No data leaves your browser.
          </p>
          <p className="text-sm text-[var(--color-muted)] mt-2">
            To connect a real backend, replace store actions with API calls and remove the <code className="text-xs bg-[var(--color-border)] px-1 rounded">persist</code> middleware.
          </p>
        </Card>
      </div>
    </div>
  )
}
