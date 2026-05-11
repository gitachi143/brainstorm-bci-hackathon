'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { dataLogger } from '@/lib/dataLogger'
import { soundManager } from '@/lib/sounds'

interface Bubble {
  x: number
  y: number
  id: number
  size: number
}

interface Props {
  onComplete: () => void
}

export default function BubblePop({ onComplete }: Props) {
  const [bubbles, setBubbles] = useState<Bubble[]>([])
  const [score, setScore] = useState(0)
  const [dwellTarget, setDwellTarget] = useState<number | null>(null)
  const [dwellProgress, setDwellProgress] = useState(0)
  const targetScore = 12
  const containerRef = useRef<HTMLDivElement>(null)
  
  // Use refs to track current values for callbacks
  const scoreRef = useRef(0)
  const bubblesRef = useRef<Bubble[]>([])
  const dwellTargetRef = useRef<number | null>(null)
  const completedRef = useRef(false)
  const poppedIds = useRef<Set<number>>(new Set())

  // Keep refs in sync
  useEffect(() => {
    scoreRef.current = score
  }, [score])

  useEffect(() => {
    bubblesRef.current = bubbles
  }, [bubbles])

  useEffect(() => {
    dwellTargetRef.current = dwellTarget
  }, [dwellTarget])

  // Check for completion
  useEffect(() => {
    if (score >= targetScore && !completedRef.current) {
      completedRef.current = true
      setTimeout(onComplete, 1000)
    }
  }, [score, onComplete])

  // Start tracking cursor
  useEffect(() => {
    dataLogger.startTracking()
    
    const handleMouseMove = (e: MouseEvent) => {
      dataLogger.logCursorPosition(e.clientX, e.clientY)
    }
    
    window.addEventListener('mousemove', handleMouseMove)
    
    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      dataLogger.stopTracking()
    }
  }, [])

  // Spawn bubbles periodically
  useEffect(() => {
    const interval = setInterval(() => {
      if (bubblesRef.current.length < 5 && scoreRef.current < targetScore) {
        spawnBubble()
      }
    }, 1000)

    // Spawn first bubble immediately
    if (bubbles.length === 0 && score === 0) {
      spawnBubble()
    }

    return () => clearInterval(interval)
  }, [])

  const spawnBubble = () => {
    const padding = 100
    const x = padding + Math.random() * (window.innerWidth - padding * 2)
    const y = 150 + Math.random() * (window.innerHeight - 350)
    const size = 70 + Math.random() * 30
    
    setBubbles(prev => [...prev, { x, y, id: Date.now() + Math.random(), size }])
  }

  const popBubble = useCallback((id: number, x: number, y: number, method: 'click' | 'hover') => {
    // Prevent double-pop
    if (poppedIds.current.has(id)) return
    poppedIds.current.add(id)
    
    const bubble = bubblesRef.current.find(b => b.id === id)
    if (!bubble) return
    
    soundManager.playPop()
    
    if (method === 'click') {
      dataLogger.logClick(
        x, y, 'bubble_pop', true,
        { x: bubble.x, y: bubble.y, size: bubble.size }
      )
    } else {
      dataLogger.logHoverSelect(
        x, y, 'bubble_pop',
        { x: bubble.x, y: bubble.y, size: bubble.size }
      )
    }
    
    setBubbles(prev => prev.filter(b => b.id !== id))
    setScore(prev => {
      const newScore = prev + 1
      scoreRef.current = newScore
      return newScore
    })
    setDwellTarget(null)
    setDwellProgress(0)
  }, [])

  const handleClick = (id: number, e: React.MouseEvent) => {
    e.stopPropagation()
    popBubble(id, e.clientX, e.clientY, 'click')
  }

  const handleMissedClick = (e: React.MouseEvent) => {
    // Only count as miss if there are bubbles
    if (bubblesRef.current.length > 0) {
      soundManager.playMiss()
      // Trigger visual effect
      if ((window as any).triggerMissEffect) {
        (window as any).triggerMissEffect(e.clientX, e.clientY)
      }
      const nearest = bubblesRef.current[0]
      dataLogger.logClick(
        e.clientX, e.clientY, 'bubble_pop', false,
        { x: nearest.x, y: nearest.y, size: nearest.size }
      )
    }
  }

  const handleMouseEnter = (id: number) => {
    setDwellTarget(id)
    setDwellProgress(0)
  }

  const handleMouseLeave = () => {
    setDwellTarget(null)
    setDwellProgress(0)
  }

  // Hover progress timer
  useEffect(() => {
    if (dwellTarget === null) return

    const interval = setInterval(() => {
      setDwellProgress(prev => {
        const next = prev + 4
        if (next >= 100) {
          // Complete hover-select
          const targetId = dwellTargetRef.current
          if (targetId !== null) {
            const bubble = bubblesRef.current.find(b => b.id === targetId)
            if (bubble) {
              popBubble(targetId, bubble.x, bubble.y, 'hover')
            }
          }
          return 0
        }
        return next
      })
    }, 50)

    return () => clearInterval(interval)
  }, [dwellTarget, popBubble])

  return (
    <div className="min-h-screen relative">
      {/* Click catcher background */}
      <div 
        ref={containerRef}
        className="fixed inset-0 z-0"
        onClick={handleMissedClick}
      />

      {/* Header */}
      <div className="fixed top-8 left-1/2 -translate-x-1/2 z-10 pointer-events-none">
        <div className="text-center">
          <div className="text-6xl font-light text-white mb-2">
            {score}<span className="text-gray-600">/{targetScore}</span>
          </div>
          <div className="text-sm text-gray-500 uppercase tracking-widest">Click or hover</div>
        </div>
      </div>

      {/* Bubbles */}
      <AnimatePresence>
        {bubbles.map(bubble => (
          <motion.button
            key={bubble.id}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 1.5, opacity: 0 }}
            whileHover={{ scale: 1.1 }}
            onClick={(e) => handleClick(bubble.id, e)}
            onMouseEnter={() => handleMouseEnter(bubble.id)}
            onMouseLeave={handleMouseLeave}
            style={{
              position: 'absolute',
              left: bubble.x,
              top: bubble.y,
              width: bubble.size,
              height: bubble.size,
            }}
            className="rounded-full border-2 border-white/40 cursor-pointer flex items-center justify-center relative z-10"
            aria-label="Pop bubble"
          >
            {/* Dwell progress ring */}
            {dwellTarget === bubble.id && (
              <svg className="absolute inset-0 w-full h-full -rotate-90">
                <circle
                  cx="50%"
                  cy="50%"
                  r="45%"
                  fill="none"
                  stroke="white"
                  strokeWidth="3"
                  strokeDasharray={`${dwellProgress * 2.83} 283`}
                />
              </svg>
            )}
            <div className="w-3 h-3 rounded-full bg-white/60" />
          </motion.button>
        ))}
      </AnimatePresence>
    </div>
  )
}
