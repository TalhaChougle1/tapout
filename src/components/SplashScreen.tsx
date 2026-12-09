/**
 * SplashScreen — 1.5s animated intro on first load per session.
 * Shows logo on black with a blue light sweep, then fades out.
 */
import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface Props { onDone: () => void }

export default function SplashScreen({ onDone }: Props) {
  const [phase, setPhase] = useState<'in' | 'hold' | 'out'>('in')

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('hold'), 400)
    const t2 = setTimeout(() => setPhase('out'),  1200)
    const t3 = setTimeout(() => onDone(),          1700)
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3) }
  }, [onDone])

  return (
    <AnimatePresence>
      {phase !== 'out' ? (
        <motion.div
          key="splash"
          className="fixed inset-0 z-[300] flex items-center justify-center bg-[#0A0A0A]"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        >
          {/* Ambient glow */}
          <motion.div
            className="absolute w-96 h-96 rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(0,174,239,0.25) 0%, transparent 70%)' }}
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1.4, opacity: 1 }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
          />

          {/* Logo */}
          <motion.div
            initial={{ opacity: 0, scale: 0.85, y: 16 }}
            animate={{ opacity: 1, scale: 1,    y: 0  }}
            transition={{ duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }}
            className="relative z-10"
          >
            <div className="bg-black rounded-2xl p-8 shadow-2xl">
              <img src="/Logo.png" alt="Tapout Fitness" className="h-20 w-auto object-contain"/>
            </div>
            <motion.div
              className="text-center mt-4 text-xs text-gray-500 tracking-[0.3em] uppercase"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}
            >
              Accounts
            </motion.div>
          </motion.div>

          {/* Light sweep */}
          <motion.div
            className="absolute inset-0 pointer-events-none"
            style={{ background: 'linear-gradient(105deg, transparent 40%, rgba(0,174,239,0.08) 50%, transparent 60%)' }}
            initial={{ x: '-100%' }}
            animate={{ x: '200%' }}
            transition={{ duration: 0.8, delay: 0.3, ease: 'easeInOut' }}
          />

          {/* Skip */}
          <button
            onClick={onDone}
            className="absolute bottom-8 right-8 text-xs text-gray-600 hover:text-gray-400 transition-colors"
          >
            Skip
          </button>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
