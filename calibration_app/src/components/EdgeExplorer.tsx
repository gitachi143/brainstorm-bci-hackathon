'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { dataLogger } from '@/lib/dataLogger'
import { soundManager } from '@/lib/sounds'

interface Props {
  onComplete: () => void
}

interface Zone {
  id: string
  x: number
  y: number
  label: string
}

export default function EdgeExplorer({ onComplete }: Props) {
  const [zones, setZones] = useState<Zone[]>([])
  const [currentZone, setCurrentZone] = useState(0)
  const [visited, setVisited] = useState<Set<string>>(new Set())
  const completedRef = useRef(false)
  const containerRef = useRef<HTMLDivElement>(null)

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

  // Generate zones covering all screen areas
  useEffect(() => {
    const w = window.innerWidth
    const h = window.innerHeight
    const pad = 60

    const zoneList: Zone[] = [
      { id: 'top-left', x: pad, y: pad + 80, label: 'Top left' },
      { id: 'top-right', x: w - pad - 80, y: pad + 80, label: 'Top right' },
      { id: 'bottom-left', x: pad, y: h - pad - 80, label: 'Bottom left' },
      { id: 'bottom-right', x: w - pad - 80, y: h - pad - 80, label: 'Bottom right' },
      { id: 'center', x: w / 2 - 40, y: h / 2 - 40, label: 'Center' },
      { id: 'top-center', x: w / 2 - 40, y: pad + 80, label: 'Top' },
      { id: 'bottom-center', x: w / 2 - 40, y: h - pad - 80, label: 'Bottom' },
      { id: 'left-center', x: pad, y: h / 2 - 40, label: 'Left' },
      { id: 'right-center', x: w - pad - 80, y: h / 2 - 40, label: 'Right' },
    ]

    setZones(zoneList)
  }, [])

  const handleZoneClick = (zone: Zone, e: React.MouseEvent) => {
    e.stopPropagation()
    if (visited.has(zone.id)) return

    soundManager.playHit()
    dataLogger.logClick(
      e.clientX, e.clientY, 'edge_explorer', true,
      { x: zone.x, y: zone.y, size: 80 },
      { zoneId: zone.id, zoneLabel: zone.label, order: visited.size + 1 }
    )

    const newVisited = new Set(visited)
    newVisited.add(zone.id)
    setVisited(newVisited)

    if (newVisited.size >= zones.length && !completedRef.current) {
      completedRef.current = true
      setTimeout(onComplete, 1000)
    } else {
      setCurrentZone(prev => prev + 1)
    }
  }

  const activeZone = zones.find(z => !visited.has(z.id))

  const handleMissedClick = (e: React.MouseEvent) => {
    // Only count as miss if there's an active zone
    if (activeZone) {
      soundManager.playMiss()
      // Trigger visual effect
      if ((window as any).triggerMissEffect) {
        (window as any).triggerMissEffect(e.clientX, e.clientY)
      }
      dataLogger.logClick(
        e.clientX, e.clientY, 'edge_explorer', false,
        { x: activeZone.x, y: activeZone.y, size: 80 }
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
          <div className="text-6xl font-light text-white mb-2">
            {visited.size}<span className="text-gray-600">/{zones.length}</span>
          </div>
          <div className="text-sm text-gray-500 uppercase tracking-widest">
            {activeZone ? `Go to ${activeZone.label.toLowerCase()}` : 'Complete'}
          </div>
        </div>
      </div>

      {/* Zones */}
      <AnimatePresence>
        {zones.map(zone => {
          const isActive = activeZone?.id === zone.id
          const isVisited = visited.has(zone.id)

          return (
            <motion.button
              key={zone.id}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ 
                scale: isActive ? 1 : 0.8, 
                opacity: isVisited ? 0.2 : isActive ? 1 : 0.3 
              }}
              whileHover={isActive ? { scale: 1.1 } : {}}
              whileTap={isActive ? { scale: 0.95 } : {}}
              onClick={(e) => isActive && handleZoneClick(zone, e)}
              style={{
                position: 'absolute',
                left: zone.x,
                top: zone.y,
              }}
              className={`w-20 h-20 rounded-full flex items-center justify-center transition-colors z-10 ${
                isVisited 
                  ? 'bg-gray-800 cursor-default' 
                  : isActive 
                    ? 'bg-white cursor-pointer' 
                    : 'bg-gray-800 cursor-default'
              }`}
              disabled={!isActive}
            >
              {isVisited ? (
                <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              ) : isActive ? (
                <div className="w-4 h-4 rounded-full bg-black" />
              ) : (
                <div className="w-3 h-3 rounded-full bg-gray-600" />
              )}
            </motion.button>
          )
        })}
      </AnimatePresence>

      {/* Guide line to active zone */}
      {activeZone && (
        <svg className="fixed inset-0 pointer-events-none z-0" style={{ width: '100%', height: '100%' }}>
          <motion.line
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 0.2 }}
            x1="50%"
            y1="50%"
            x2={activeZone.x + 40}
            y2={activeZone.y + 40}
            stroke="white"
            strokeWidth="1"
            strokeDasharray="8 8"
          />
        </svg>
      )}
    </div>
  )
}
