'use client'

import { useState, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import { dataLogger } from '@/lib/dataLogger'

interface Props {
  onComplete: () => void
}

interface Point {
  x: number
  y: number
}

export default function PathTracing({ onComplete }: Props) {
  const [paths, setPaths] = useState<Point[][]>([])
  const [currentPath, setCurrentPath] = useState<Point[]>([])
  const [isDrawing, setIsDrawing] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pathCount = 4
  const pathsRef = useRef<Point[][]>([])
  const completedRef = useRef(false)

  // Keep ref in sync
  useEffect(() => {
    pathsRef.current = paths
  }, [paths])

  // Check for completion
  useEffect(() => {
    if (paths.length >= pathCount && !completedRef.current) {
      completedRef.current = true
      setTimeout(onComplete, 1000)
    }
  }, [paths.length, onComplete])

  // Draw canvas
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Clear canvas
    ctx.fillStyle = '#111'
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    // Draw previous paths (faded)
    paths.forEach(path => {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)'
      ctx.lineWidth = 3
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      
      ctx.beginPath()
      path.forEach((point, i) => {
        if (i === 0) ctx.moveTo(point.x, point.y)
        else ctx.lineTo(point.x, point.y)
      })
      ctx.stroke()
    })

    // Draw current path (bright)
    if (currentPath.length > 0) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)'
      ctx.lineWidth = 3
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      
      ctx.beginPath()
      currentPath.forEach((point, i) => {
        if (i === 0) ctx.moveTo(point.x, point.y)
        else ctx.lineTo(point.x, point.y)
      })
      ctx.stroke()
    }
  }, [paths, currentPath])

  const sessionStart = useRef(Date.now())

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current?.getBoundingClientRect()
    if (!rect) return
    
    setIsDrawing(true)
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    
    setCurrentPath([{ x, y }])
  }

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return
    
    const rect = canvasRef.current?.getBoundingClientRect()
    if (!rect) return
    
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    
    setCurrentPath(prev => [...prev, { x, y }])
  }

  const handleMouseUp = () => {
    if (!isDrawing) return
    
    setIsDrawing(false)
    
    if (currentPath.length > 10) {
      // Convert path to trajectory format with timestamps
      const trajectory = currentPath.map((p, i) => ({
        x: p.x,
        y: p.y,
        t: Date.now() - sessionStart.current - (currentPath.length - i) * 16 // approximate timestamps
      }))
      
      dataLogger.logPathDrawn('path_tracing', trajectory, {
        pathLength: currentPath.length
      })
      
      setPaths(prev => {
        const newPaths = [...prev, currentPath]
        pathsRef.current = newPaths
        return newPaths
      })
    }
    
    setCurrentPath([])
  }

  const handleMouseLeave = () => {
    if (isDrawing) {
      handleMouseUp()
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6">
      {/* Header */}
      <div className="fixed top-8 left-1/2 -translate-x-1/2 z-10">
        <div className="text-center">
          <div className="text-6xl font-light text-white mb-2">
            {paths.length}<span className="text-gray-600">/{pathCount}</span>
          </div>
          <div className="text-sm text-gray-500 uppercase tracking-widest">Draw anything</div>
        </div>
      </div>

      {/* Canvas */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="mt-24"
      >
        <canvas
          ref={canvasRef}
          width={800}
          height={500}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseLeave}
          className="rounded-2xl border border-gray-800 bg-gray-900 cursor-crosshair"
          style={{ touchAction: 'none' }}
        />
        
        <p className="mt-6 text-center text-gray-500">
          Click and drag to draw
        </p>
      </motion.div>
    </div>
  )
}
