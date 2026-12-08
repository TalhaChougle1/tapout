import PageHeader from '@/components/PageHeader'
import { useAppStore } from '@/store/appStore'
import { useToast } from '@/components/Toast'
import { RotateCcw } from 'lucide-react'

export default function SettingsPage() {
  const { resetToSeed } = useAppStore()
  const { toast } = useToast()

  return (
    <div>
      <PageHeader title="Settings" />
      <div className="max-w-lg space-y-6">
        <div className="bg-white rounded-2xl p-6 card-shadow">
          <h2 className="text-base font-bold text-gray-800 mb-1" style={{ fontFamily: 'var(--font-heading)' }}>Reset Demo Data</h2>
          <p className="text-sm text-gray-500 mb-4">This will restore all data back to the original seed dataset. Any sales, expenses, payroll runs, or petty cash entries you created will be lost.</p>
          <button
            onClick={() => { resetToSeed(); toast('Demo data reset to initial seed', 'info') }}
            className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white text-sm font-semibold rounded-xl hover:bg-red-700 transition-colors"
          >
            <RotateCcw size={15} /> Reset Demo Data
          </button>
        </div>

        <div className="bg-white rounded-2xl p-6 card-shadow">
          <h2 className="text-base font-bold text-gray-800 mb-1" style={{ fontFamily: 'var(--font-heading)' }}>About</h2>
          <p className="text-sm text-gray-500">Tapout Fitness Accounts — a fully client-side demo application. All data is stored in <code className="bg-gray-100 px-1 rounded">localStorage</code>. No data leaves your browser.</p>
          <p className="text-sm text-gray-400 mt-2">To connect a real backend, replace the Zustand store actions with API calls and remove the <code className="bg-gray-100 px-1 rounded">persist</code> middleware.</p>
        </div>
      </div>
    </div>
  )
}
