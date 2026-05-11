'use client'

import { useState, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useNeuralStream } from '@/hooks/useNeuralStream'
import Link from 'next/link'

export default function GamerMode() {
  const [serverUrl, setServerUrl] = useState('ws://localhost:8765')
  const [isManualMode, setIsManualMode] = useState(false)
  const { status, config, currentFrame, fps, connect, disconnect } = useNeuralStream(
    serverUrl,
    isManualMode ? false : true
  )
  
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [score, setScore] = useState(0)
  const [highScore, setHighScore] = useState(0)

  // Render visualization
  useEffect(() => {
    if (!canvasRef.current || !currentFrame || !config) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const width = canvas.width
    const height = canvas.height
    const cellSize = Math.min(width, height) / config.gridSize

    // Clear canvas
    ctx.fillStyle = '#0a0a0f'
    ctx.fillRect(0, 0, width, height)

    // Find max value for scoring
    let maxValue = 0
    for (const row of currentFrame.grid) {
      for (const val of row) {
        maxValue = Math.max(maxValue, val)
      }
    }

    // Update score based on max value (gamification)
    const newScore = Math.floor(maxValue * 100000)
    setScore(newScore)
    if (newScore > highScore) {
      setHighScore(newScore)
    }

    // Render grid with gamer aesthetic
    for (let i = 0; i < currentFrame.grid.length; i++) {
      for (let j = 0; j < currentFrame.grid[i].length; j++) {
        const value = currentFrame.grid[i][j]
        const intensity = Math.min(1, value / (maxValue || 1))
        
        // Cyberpunk color scheme
        const r = Math.floor(255 * intensity)
        const g = Math.floor(100 * intensity)
        const b = Math.floor(255 * (1 - intensity * 0.5))
        
        ctx.fillStyle = `rgb(${r}, ${g}, ${b})`
        ctx.fillRect(j * cellSize, i * cellSize, cellSize - 1, cellSize - 1)
        
        // Add glow effect for high values
        if (intensity > 0.7) {
          ctx.shadowBlur = 20
          ctx.shadowColor = `rgba(${r}, ${g}, ${b}, 0.8)`
          ctx.fillRect(j * cellSize, i * cellSize, cellSize - 1, cellSize - 1)
          ctx.shadowBlur = 0
        }
      }
    }

    // Draw crosshair at max location
    const maxLoc = findMaxLocation(currentFrame.grid)
    if (maxLoc) {
      const x = maxLoc.col * cellSize + cellSize / 2
      const y = maxLoc.row * cellSize + cellSize / 2
      
      ctx.strokeStyle = '#00ff00'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.arc(x, y, cellSize * 2, 0, Math.PI * 2)
      ctx.stroke()
      
      // Crosshair lines
      ctx.beginPath()
      ctx.moveTo(x - cellSize * 3, y)
      ctx.lineTo(x + cellSize * 3, y)
      ctx.moveTo(x, y - cellSize * 3)
      ctx.lineTo(x, y + cellSize * 3)
      ctx.stroke()
    }
  }, [currentFrame, config, highScore])

  const findMaxLocation = (grid: number[][]) => {
    let maxVal = -Infinity
    let maxRow = 0
    let maxCol = 0
    
    for (let i = 0; i < grid.length; i++) {
      for (let j = 0; j < grid[i].length; j++) {
        if (grid[i][j] > maxVal) {
          maxVal = grid[i][j]
          maxRow = i
          maxCol = j
        }
      }
    }
    
    return { row: maxRow, col: maxCol, value: maxVal }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-neural-dark to-pink-900 p-6">
      {/* Header with game stats */}
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <Link href="/" className="text-gray-400 hover:text-white transition-colors">
            ← Back
          </Link>
          <div className="flex items-center gap-4">
            <div className="text-center">
              <div className="text-xs text-gray-500 mb-1">FPS</div>
              <div className="text-2xl font-bold text-green-400">{fps}</div>
            </div>
            <div className="text-center">
              <div className="text-xs text-gray-500 mb-1">SCORE</div>
              <div className="text-2xl font-bold text-purple-400">{score.toLocaleString()}</div>
            </div>
            <div className="text-center">
              <div className="text-xs text-gray-500 mb-1">HIGH SCORE</div>
              <div className="text-2xl font-bold text-pink-400">{highScore.toLocaleString()}</div>
            </div>
          </div>
        </div>

        {/* Main gaming interface */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Visualization canvas */}
          <div className="lg:col-span-2">
            <div className="glass-morphism rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-gradient">NEURAL SCANNER</h2>
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${status.connected ? 'bg-green-400 animate-pulse' : 'bg-red-400'}`} />
                  <span className="text-sm text-gray-400">
                    {status.connecting ? 'CONNECTING...' : status.connected ? 'ONLINE' : 'OFFLINE'}
                  </span>
                </div>
              </div>
              
              <canvas
                ref={canvasRef}
                width={640}
                height={640}
                className="w-full rounded-lg border-2 border-purple-500/30 shadow-2xl"
              />
              
              {currentFrame && (
                <div className="mt-4 grid grid-cols-3 gap-4 text-center">
                  <div className="glass-morphism rounded-lg p-3">
                    <div className="text-xs text-gray-500">TIME</div>
                    <div className="text-lg font-bold text-cyan-400">{currentFrame.time.toFixed(2)}s</div>
                  </div>
                  <div className="glass-morphism rounded-lg p-3">
                    <div className="text-xs text-gray-500">CHANNELS</div>
                    <div className="text-lg font-bold text-cyan-400">{config?.channelsCoords.length || 0}</div>
                  </div>
                  <div className="glass-morphism rounded-lg p-3">
                    <div className="text-xs text-gray-500">GRID</div>
                    <div className="text-lg font-bold text-cyan-400">{config?.gridSize}x{config?.gridSize}</div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Side panel with controls */}
          <div className="space-y-6">
            {/* Connection controls */}
            <div className="glass-morphism rounded-2xl p-6">
              <h3 className="text-lg font-bold mb-4 text-gradient">CONNECTION</h3>
              <div className="space-y-4">
                <div>
                  <label className="text-sm text-gray-400 block mb-2">Server URL</label>
                  <input
                    type="text"
                    value={serverUrl}
                    onChange={(e) => setServerUrl(e.target.value)}
                    className="w-full px-4 py-2 bg-neural-darker border border-gray-700 rounded-lg text-white focus:border-purple-500 focus:outline-none"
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
                  }}
                  className={`w-full py-3 rounded-lg font-bold transition-all ${
                    status.connected
                      ? 'bg-red-600 hover:bg-red-700'
                      : 'bg-gradient-to-r from-purple-600 to-pink-600 hover:scale-105'
                  }`}
                >
                  {status.connected ? 'DISCONNECT' : 'CONNECT'}
                </button>
              </div>
            </div>

            {/* Leaderboard placeholder */}
            <div className="glass-morphism rounded-2xl p-6">
              <h3 className="text-lg font-bold mb-4 text-gradient">LEADERBOARD</h3>
              <div className="space-y-3">
                {[
                  { rank: 1, name: 'PRO_SURGEON', score: highScore || 450000, you: highScore > 0 },
                  { rank: 2, name: 'NEURAL_ACE', score: 420000 },
                  { rank: 3, name: 'DR_HOTSPOT', score: 390000 },
                  { rank: 4, name: 'BRAIN_MASTER', score: 350000 },
                  { rank: 5, name: 'CORTEX_KING', score: 320000 },
                ].map((entry) => (
                  <div
                    key={entry.rank}
                    className={`flex items-center justify-between p-2 rounded ${
                      entry.you ? 'bg-purple-900/50 border border-purple-500' : 'bg-neural-darker/30'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-lg font-bold text-gray-500">#{entry.rank}</span>
                      <span className={`text-sm ${entry.you ? 'text-purple-400 font-bold' : 'text-gray-400'}`}>
                        {entry.name}
                      </span>
                    </div>
                    <span className="text-sm font-bold text-green-400">{entry.score.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Power-ups concept */}
            <div className="glass-morphism rounded-2xl p-6">
              <h3 className="text-lg font-bold mb-4 text-gradient">POWER-UPS</h3>
              <div className="space-y-2">
                <div className="flex items-center justify-between p-3 bg-neural-darker/30 rounded-lg">
                  <span className="text-sm">🎯 Precision Mode</span>
                  <span className="text-xs text-green-400">ACTIVE</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-neural-darker/30 rounded-lg opacity-50">
                  <span className="text-sm">⚡ Turbo Scan</span>
                  <span className="text-xs text-gray-500">LOCKED</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-neural-darker/30 rounded-lg opacity-50">
                  <span className="text-sm">🔥 Heatwave</span>
                  <span className="text-xs text-gray-500">LOCKED</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tips */}
        <div className="mt-6 glass-morphism rounded-2xl p-4 text-center">
          <p className="text-sm text-gray-400">
            💡 <span className="text-purple-400 font-semibold">Pro Tip:</span> Move the array to find hotspots and maximize your score!
          </p>
        </div>
      </div>
    </div>
  )
}
