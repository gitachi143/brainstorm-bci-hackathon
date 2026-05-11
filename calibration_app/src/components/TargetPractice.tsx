'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { dataLogger } from '@/lib/dataLogger'
import { soundManager } from '@/lib/sounds'

interface Props {
  onComplete: () => void
}

export default function TargetPractice({ onComplete }: Props) {
  const [targets, setTargets] = useState<Array<{ x: number; y: number; id: number }>>([])
  const [score, setScore] = useState(0)
  const [instruction, setInstruction] = useState('Click targets')
  const targetCount = 12
  const scoreRef = useRef(0)
  const containerRef = useRef<HTMLDivElement>(null)
  const clickedIds = useRef<Set<number>>(new Set())

  useEffect(() => {
    scoreRef.current = score
  }, [score])

  // Start tracking and handle mouse moves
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

  const spawnTarget = () => {
    const currentScore = scoreRef.current
    
    if (currentScore >= targetCount) {
      setInstruction('Complete')
      setTimeout(onComplete, 1000)
      return
    }

    // Vary target positions to cover more screen area
    const regions = [
      { xMin: 80, xMax: 300, yMin: 120, yMax: 300 },     // top-left
      { xMin: 300, xMax: 600, yMin: 120, yMax: 300 },    // top-center
      { xMin: 600, xMax: 900, yMin: 120, yMax: 300 },    // top-right
      { xMin: 80, xMax: 300, yMin: 300, yMax: 500 },     // mid-left
      { xMin: 300, xMax: 600, yMin: 300, yMax: 500 },    // center
      { xMin: 600, xMax: 900, yMin: 300, yMax: 500 },    // mid-right
      { xMin: 80, xMax: 300, yMin: 500, yMax: 700 },     // bottom-left
      { xMin: 300, xMax: 600, yMin: 500, yMax: 700 },    // bottom-center
      { xMin: 600, xMax: 900, yMin: 500, yMax: 700 },    // bottom-right
    ]
    
    const w = window.innerWidth
    const h = window.innerHeight
    const region = regions[scoreRef.current % regions.length]
    
    // Scale regions to actual screen size
    const scaleX = w / 1000
    const scaleY = h / 800
    
    const x = region.xMin * scaleX + Math.random() * (region.xMax - region.xMin) * scaleX
    const y = region.yMin * scaleY + Math.random() * (region.yMax - region.yMin) * scaleY
    
    setTargets([{ x, y, id: Date.now() }])
  }

  const handleClick = (id: number, e: React.MouseEvent) => {
    e.stopPropagation()
    
    // Prevent double-click on same target
    if (clickedIds.current.has(id)) return
    clickedIds.current.add(id)
    
    const target = targets.find(t => t.id === id)
    if (target) {
      soundManager.playHit()
      dataLogger.logClick(
        e.clientX, 
        e.clientY, 
        'target_practice', 
        true,  // hit
        { x: target.x, y: target.y, size: 80 }
      )
    }
    
    setTargets(prev => prev.filter(t => t.id !== id))
    setScore(prev => {
      scoreRef.current = prev + 1
      return prev + 1
    })
    setTimeout(spawnTarget, 300)
  }

  const handleMissedClick = (e: React.MouseEvent) => {
    // Only count as miss if there's an active target
    if (targets.length > 0) {
      soundManager.playMiss()
      // Trigger visual effect
      if ((window as any).triggerMissEffect) {
        (window as any).triggerMissEffect(e.clientX, e.clientY)
      }
      dataLogger.logClick(
        e.clientX, 
        e.clientY, 
        'target_practice', 
        false,  // miss
        { x: targets[0].x, y: targets[0].y, size: 80 }
      )
    }
  }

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
          <div className="text-6xl font-light text-white mb-2">{score}<span className="text-gray-600">/{targetCount}</span></div>
          <div className="text-sm text-gray-500 uppercase tracking-widest">{instruction}</div>
        </div>
      </div>

      {/* Targets */}
      <AnimatePresence>
        {targets.map(target => (
          <motion.button
            key={target.id}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 1.5, opacity: 0 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={(e) => handleClick(target.id, e)}
            style={{
              position: 'absolute',
              left: target.x,
              top: target.y,
            }}
            className="w-20 h-20 rounded-full bg-white flex items-center justify-center cursor-pointer z-10"
            aria-label="Click target"
          >
            <div className="w-4 h-4 rounded-full bg-black" />
          </motion.button>
        ))}
      </AnimatePresence>
    </div>
  )
}
