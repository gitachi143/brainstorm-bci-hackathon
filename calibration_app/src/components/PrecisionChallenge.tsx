'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { dataLogger } from '@/lib/dataLogger'
import { soundManager } from '@/lib/sounds'

interface Props {
  onComplete: () => void
}

interface Target {
  id: number
  x: number
  y: number
  size: number
}

export default function PrecisionChallenge({ onComplete }: Props) {
  const [targets, setTargets] = useState<Target[]>([])
  const [score, setScore] = useState(0)
  const [misses, setMisses] = useState(0)
  const targetCount = 12
  const scoreRef = useRef(0)
  const completedRef = useRef(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const clickedIds = useRef<Set<number>>(new Set())

  useEffect(() => {
    scoreRef.current = score
  }, [score])

  // Start tracking cursor
  useEffect(() => {
    dataLogger.startTracking()
    
    const handleMouseMove = (e: MouseEvent) => {
      dataLogger.logCursorPosition(e.clientX, e.clientY)
    }
    
    window.addEventListener('mousemove', handleMouseMove)
    spawnTarget()
    
    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      dataLogger.stopTracking()
    }
  }, [])

  useEffect(() => {
    if (score >= targetCount && !completedRef.current) {
      completedRef.current = true
      setTimeout(onComplete, 1000)
    }
  }, [score, onComplete])

  const spawnTarget = () => {
    if (scoreRef.current >= targetCount) return

    const padding = 150
    const w = window.innerWidth
    const h = window.innerHeight
    
    // Smaller targets for precision (20-40px)
    const size = 24 + Math.random() * 20
    const x = padding + Math.random() * (w - padding * 2)
    const y = 150 + Math.random() * (h - 350)

    setTargets([{ id: Date.now(), x, y, size }])
  }

  const handleTargetClick = (target: Target, e: React.MouseEvent) => {
    e.stopPropagation()
    
    // Prevent double-click
    if (clickedIds.current.has(target.id)) return
    clickedIds.current.add(target.id)
    
    soundManager.playHit()
    dataLogger.logClick(
      e.clientX, e.clientY, 'precision_challenge', true,
      { x: target.x, y: target.y, size: target.size }
    )

    setTargets([])
    setScore(prev => {
      scoreRef.current = prev + 1
      return prev + 1
    })
    
    setTimeout(spawnTarget, 400)
  }

  const handleMiss = (e: React.MouseEvent) => {
    // Only log if there's an active target
    if (targets.length > 0) {
      soundManager.playMiss()
      // Trigger visual effect
      if ((window as any).triggerMissEffect) {
        (window as any).triggerMissEffect(e.clientX, e.clientY)
      }
      dataLogger.logClick(
        e.clientX, e.clientY, 'precision_challenge', false,
        { x: targets[0].x, y: targets[0].y, size: targets[0].size }
      )
      setMisses(prev => prev + 1)
    }
  }

  return (
    <div className="min-h-screen relative">
      {/* Click catcher background */}
      <div 
        ref={containerRef}
        className="fixed inset-0 z-0"
        onClick={handleMiss}
      />

      {/* Header */}
      <div className="fixed top-8 left-1/2 -translate-x-1/2 z-10 pointer-events-none">
        <div className="text-center">
          <div className="text-6xl font-light text-white mb-2">
            {score}<span className="text-gray-600">/{targetCount}</span>
          </div>
          <div className="text-sm text-gray-500 uppercase tracking-widest">
            Precision mode
          </div>
          {misses > 0 && (
            <div className="text-xs text-gray-600 mt-2">
              {misses} missed
            </div>
          )}
        </div>
      </div>

      {/* Small precision targets */}
      <AnimatePresence>
        {targets.map(target => (
          <motion.button
            key={target.id}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 2, opacity: 0 }}
            whileHover={{ scale: 1.2 }}
            onClick={(e) => handleTargetClick(target, e)}
            style={{
              position: 'absolute',
              left: target.x,
              top: target.y,
              width: target.size,
              height: target.size,
            }}
            className="rounded-full bg-white flex items-center justify-center cursor-pointer z-10"
          >
            <div 
              className="rounded-full bg-black" 
              style={{ width: target.size * 0.3, height: target.size * 0.3 }}
            />
          </motion.button>
        ))}
      </AnimatePresence>

      {/* Hint for difficulty */}
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 text-xs text-gray-700 pointer-events-none">
        Smaller targets test fine motor control
      </div>
    </div>
  )
}
