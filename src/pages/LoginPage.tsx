import { useState } from 'react'
import { motion } from 'framer-motion'
import { useAppStore } from '@/store/appStore'
import Logo from '@/components/Logo'

export default function LoginPage() {
  const { login, users } = useAppStore()
  const [role, setRole]   = useState<'admin' | 'viewer'>('admin')
  const [error, setError] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const user = users.find(u => u.role === role)
    if (user) { login(user); setError('') }
    else setError('User not found.')
  }

  return (
    <div className="min-h-dvh bg-[var(--color-page-bg)] flex items-center justify-center p-4">
      <motion.div
        className="w-full max-w-sm"
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 28 }}
      >
        {/* Logo card */}
        <div className="bg-[#0A0A0A] rounded-[var(--radius-xl)] p-8 flex flex-col items-center mb-5 shadow-[var(--shadow-modal)]">
          <Logo size="lg" />
          <p className="text-gray-400 text-xs mt-4 tracking-[0.2em] uppercase">Accounts Portal</p>
        </div>

        {/* Login form */}
        <div className="card p-6 space-y-4">
          <h1 className="text-lg font-bold text-[var(--color-text)]" style={{ fontFamily: 'var(--font-heading)' }}>
            Sign in
          </h1>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-medium text-[var(--color-text-2)] block mb-2">Role (Demo)</label>
              <div className="flex gap-2">
                {(['admin', 'viewer'] as const).map(r => (
                  <button key={r} type="button" onClick={() => setRole(r)}
                    className={`flex-1 py-2.5 text-sm font-medium rounded-xl border transition-colors capitalize
                      ${role === r
                        ? 'bg-[var(--color-brand)] text-white border-[var(--color-brand)]'
                        : 'border-[var(--color-border)] text-[var(--color-text-2)] hover:bg-[var(--color-border)]'
                      }`}
                  >{r}</button>
                ))}
              </div>
              <p className="text-[11px] text-[var(--color-muted)] mt-1.5">
                {role === 'admin' ? 'Full access — can edit everything' : 'Read-only — view only'}
              </p>
            </div>

            {error && <p className="text-xs text-red-600">{error}</p>}

            <button type="submit"
              className="w-full py-3 bg-[var(--color-brand)] hover:bg-[var(--color-brand-dark)] text-white font-semibold
                rounded-xl transition-colors active:scale-[0.98] text-sm">
              Continue as {role === 'admin' ? 'Admin' : 'Viewer'}
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  )
}
