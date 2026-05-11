'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNeuralStream } from '@/hooks/useNeuralStream'
import Link from 'next/link'

export default function SimpleMode() {
  const [serverUrl, setServerUrl] = useState('ws://localhost:8765')
  const [isManualMode, setIsManualMode] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  
  const { status, config, currentFrame, fps, connect, disconnect } = useNeuralStream(
    serverUrl,
    isManualMode ? false : true
  )
  
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [hotspotStrength, setHotspotStrength] = useState(0)
  const [hotspotPosition, setHotspotPosition] = useState({ x: 16, y: 16 })

  // Render visualization - simple and clean
  useEffect(() => {
    if (!canvasRef.current || !currentFrame || !config) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const width = canvas.width
    const height = canvas.height
    const centerX = width / 2
    const centerY = height / 2

    // Clear canvas
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, width, height)

    // Find hotspot
    let maxVal = -Infinity
    let maxRow = 0
    let maxCol = 0
    
    for (let i = 0; i < currentFrame.grid.length; i++) {
      for (let j = 0; j < currentFrame.grid[i].length; j++) {
        if (currentFrame.grid[i][j] > maxVal) {
          maxVal = currentFrame.grid[i][j]
          maxRow = i
          maxCol = j
        }
      }
    }

    setHotspotPosition({ x: maxCol, y: maxRow })
    setHotspotStrength(Math.min(100, maxVal * 10000))

    // Draw minimal heatmap - only show strong signals
    const cellSize = Math.min(width, height) / config.gridSize
    const threshold = maxVal * 0.3 // Only show top 30%

    for (let i = 0; i < currentFrame.grid.length; i++) {
      for (let j = 0; j < currentFrame.grid[i].length; j++) {
        const value = currentFrame.grid[i][j]
        if (value > threshold) {
          const intensity = (value - threshold) / (maxVal - threshold)
          const alpha = intensity * 0.6
          
          // Soft, rounded rectangles
          ctx.fillStyle = `rgba(99, 102, 241, ${alpha})`
          ctx.beginPath()
          ctx.roundRect(j * cellSize, i * cellSize, cellSize - 2, cellSize - 2, 4)
          ctx.fill()
        }
      }
    }

    // Draw central crosshair
    ctx.strokeStyle = '#d1d5db'
    ctx.lineWidth = 1
    ctx.setLineDash([5, 5])
    ctx.beginPath()
    ctx.moveTo(centerX, 0)
    ctx.lineTo(centerX, height)
    ctx.moveTo(0, centerY)
    ctx.lineTo(width, centerY)
    ctx.stroke()
    ctx.setLineDash([])

    // Draw arrow pointing to hotspot
    const hotspotX = maxCol * cellSize + cellSize / 2
    const hotspotY = maxRow * cellSize + cellSize / 2
    
    const dx = hotspotX - centerX
    const dy = hotspotY - centerY
    const distance = Math.sqrt(dx * dx + dy * dy)
    
    if (distance > 50) {
      const angle = Math.atan2(dy, dx)
      const arrowLength = 80
      const arrowX = centerX + Math.cos(angle) * arrowLength
      const arrowY = centerY + Math.sin(angle) * arrowLength
      
      // Arrow
      ctx.strokeStyle = '#6366f1'
      ctx.fillStyle = '#6366f1'
      ctx.lineWidth = 4
      ctx.beginPath()
      ctx.moveTo(centerX, centerY)
      ctx.lineTo(arrowX, arrowY)
      ctx.stroke()
      
      // Arrowhead
      const headLength = 15
      ctx.beginPath()
      ctx.moveTo(arrowX, arrowY)
      ctx.lineTo(
        arrowX - headLength * Math.cos(angle - Math.PI / 6),
        arrowY - headLength * Math.sin(angle - Math.PI / 6)
      )
      ctx.lineTo(
        arrowX - headLength * Math.cos(angle + Math.PI / 6),
        arrowY - headLength * Math.sin(angle + Math.PI / 6)
      )
      ctx.closePath()
      ctx.fill()
    } else {
      // Centered - draw checkmark
      ctx.strokeStyle = '#10b981'
      ctx.lineWidth = 6
      ctx.beginPath()
      ctx.moveTo(centerX - 30, centerY)
      ctx.lineTo(centerX - 10, centerY + 20)
      ctx.lineTo(centerX + 30, centerY - 20)
      ctx.stroke()
    }

  }, [currentFrame, config])

  const getStatusColor = () => {
    if (hotspotStrength > 70) return 'text-green-500'
    if (hotspotStrength > 40) return 'text-yellow-500'
    return 'text-red-500'
  }

  const getStatusMessage = () => {
    if (!status.connected) return 'Not Connected'
    if (hotspotStrength > 70) return 'Perfect Position ✓'
    if (hotspotStrength > 40) return 'Good Signal'
    return 'Keep Searching'
  }

  return (
    <div className="min-h-screen bg-white p-6">
      <div className="max-w-6xl mx-auto">
        {/* Minimal header */}
        <div className="flex items-center justify-between mb-8">
          <Link href="/" className="text-gray-400 hover:text-gray-600 transition-colors text-sm">
            ← Back
          </Link>
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            ⚙️
          </button>
        </div>

        {/* Main content */}
        <div className="space-y-8">
          {/* Status indicator */}
          <div className="text-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className={`text-6xl font-bold mb-2 ${getStatusColor()}`}
            >
              {Math.round(hotspotStrength)}%
            </motion.div>
            <div className="text-2xl text-gray-600 mb-4">{getStatusMessage()}</div>
            <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full ${
              status.connected ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-500'
            }`}>
              <div className={`w-2 h-2 rounded-full ${status.connected ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`} />
              <span className="text-sm font-medium">
                {status.connecting ? 'Connecting...' : status.connected ? 'Connected' : 'Disconnected'}
              </span>
            </div>
          </div>

          {/* Canvas */}
          <div className="flex justify-center">
            <div className="bg-white rounded-3xl shadow-2xl p-8 border border-gray-100">
              <canvas
                ref={canvasRef}
                width={600}
                height={600}
                className="rounded-2xl"
              />
            </div>
          </div>

          {/* Simple instructions */}
          <div className="text-center text-gray-500 text-sm max-w-md mx-auto">
            <p>Move the array using arrow keys to find the optimal position.</p>
            <p className="mt-2">The arrow shows which direction to move.</p>
          </div>
        </div>

        {/* Settings panel */}
        <AnimatePresence>
          {showSettings && (
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 50 }}
              className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-white rounded-2xl shadow-2xl p-6 border border-gray-200 max-w-md w-full mx-4"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-800">Settings</h3>
                <button
                  onClick={() => setShowSettings(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="text-sm text-gray-600 block mb-2">Server URL</label>
                  <input
                    type="text"
                    value={serverUrl}
                    onChange={(e) => setServerUrl(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:border-indigo-500 focus:outline-none"
                    placeholder="ws://localhost:8765"
                  />
                </div>
                
                <button
                  onClick={() => {
                    setIsManualMode(true)
                    if (status.connected) {
                      disconnect()
                    } else {
                      connect()
                    }
                    setShowSettings(false)
                  }}
                  className={`w-full py-3 rounded-lg font-medium transition-all ${
                    status.connected
                      ? 'bg-red-500 hover:bg-red-600 text-white'
                      : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                  }`}
                >
                  {status.connected ? 'Disconnect' : 'Connect'}
                </button>

                {config && (
                  <div className="pt-4 border-t border-gray-100">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <div className="text-gray-500">Channels</div>
                        <div className="font-medium text-gray-800">{config.channelsCoords.length}</div>
                      </div>
                      <div>
                        <div className="text-gray-500">Sample Rate</div>
                        <div className="font-medium text-gray-800">{config.fs} Hz</div>
                      </div>
                      <div>
                        <div className="text-gray-500">Grid</div>
                        <div className="font-medium text-gray-800">{config.gridSize}×{config.gridSize}</div>
                      </div>
                      <div>
                        <div className="text-gray-500">FPS</div>
                        <div className="font-medium text-gray-800">{fps}</div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
