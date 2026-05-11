'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface Ripple {
  id: number
  x: number
  y: number
}

export default function MissEffect() {
  const [ripples, setRipples] = useState<Ripple[]>([])
  const [showVignette, setShowVignette] = useState(false)

  const triggerMiss = useCallback((x: number, y: number) => {
    // Add ripple
    const id = Date.now()
    setRipples(prev => [...prev, { id, x, y }])
    
    // Remove ripple after animation
    setTimeout(() => {
      setRipples(prev => prev.filter(r => r.id !== id))
    }, 600)
    
    // Flash vignette
    setShowVignette(true)
    setTimeout(() => setShowVignette(false), 300)
  }, [])

  // Expose trigger function globally
  useEffect(() => {
    (window as any).triggerMissEffect = triggerMiss
    return () => {
      delete (window as any).triggerMissEffect
    }
  }, [triggerMiss])

  return (
    <>
      {/* Red vignette overlay */}
      <AnimatePresence>
        {showVignette && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 pointer-events-none z-40"
            style={{
              background: 'radial-gradient(ellipse at center, transparent 40%, rgba(220, 38, 38, 0.4) 100%)',
            }}
          />
        )}
      </AnimatePresence>

      {/* Ripple effects */}
      <AnimatePresence>
        {ripples.map(ripple => (
          <motion.div
            key={ripple.id}
            initial={{ scale: 0, opacity: 0.8 }}
            animate={{ scale: 3, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="fixed pointer-events-none z-40"
            style={{
              left: ripple.x - 40,
              top: ripple.y - 40,
              width: 80,
              height: 80,
              borderRadius: '50%',
              border: '3px solid #ef4444',
              boxShadow: '0 0 20px rgba(239, 68, 68, 0.5)',
            }}
          />
        ))}
      </AnimatePresence>
    </>
  )
}
