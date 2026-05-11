'use client'

import { useState, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useNeuralStream } from '@/hooks/useNeuralStream'
import Link from 'next/link'
import { valueToColor } from '@/lib/neuralData'

export default function TechMode() {
  const [serverUrl, setServerUrl] = useState('ws://localhost:8765')
  const [isManualMode, setIsManualMode] = useState(false)
  const [showRawData, setShowRawData] = useState(false)
  const [colorScale, setColorScale] = useState({ min: -0.02, max: 0.02 })
  
  const { status, config, currentFrame, fps, connect, disconnect } = useNeuralStream(
    serverUrl,
    isManualMode ? false : true
  )
  
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [channelStats, setChannelStats] = useState({ min: 0, max: 0, mean: 0, std: 0 })

  // Calculate statistics
  useEffect(() => {
    if (!currentFrame) return
    
    const data = currentFrame.data
    const min = Math.min(...data)
    const max = Math.max(...data)
    const mean = data.reduce((a, b) => a + b, 0) / data.length
    const variance = data.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / data.length
    const std = Math.sqrt(variance)
    
    setChannelStats({ min, max, mean, std })
  }, [currentFrame])

  // Render visualization
  useEffect(() => {
    if (!canvasRef.current || !currentFrame || !config) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const width = canvas.width
    const height = canvas.height
    const cellSize = Math.min(width, height) / config.gridSize
    const padding = 20

    // Clear canvas
    ctx.fillStyle = '#0a0a0f'
    ctx.fillRect(0, 0, width, height)

    // Draw grid lines
    ctx.strokeStyle = '#1a1a24'
    ctx.lineWidth = 0.5
    for (let i = 0; i <= config.gridSize; i++) {
      ctx.beginPath()
      ctx.moveTo(padding + i * cellSize, padding)
      ctx.lineTo(padding + i * cellSize, padding + config.gridSize * cellSize)
      ctx.stroke()
      
      ctx.beginPath()
      ctx.moveTo(padding, padding + i * cellSize)
      ctx.lineTo(padding + config.gridSize * cellSize, padding + i * cellSize)
      ctx.stroke()
    }

    // Render heatmap
    for (let i = 0; i < currentFrame.grid.length; i++) {
      for (let j = 0; j < currentFrame.grid[i].length; j++) {
        const value = currentFrame.grid[i][j]
        const color = valueToColor(value, colorScale.min, colorScale.max)
        
        ctx.fillStyle = color
        ctx.fillRect(
          padding + j * cellSize + 1,
          padding + i * cellSize + 1,
          cellSize - 2,
          cellSize - 2
        )
      }
    }

    // Draw axis labels
    ctx.fillStyle = '#666'
    ctx.font = '10px monospace'
    ctx.textAlign = 'center'
    
    // Column numbers (top)
    for (let i = 0; i < config.gridSize; i += 4) {
      ctx.fillText(
        (i + 1).toString(),
        padding + i * cellSize + cellSize / 2,
        padding - 5
      )
    }
    
    // Row numbers (left)
    ctx.textAlign = 'right'
    for (let i = 0; i < config.gridSize; i += 4) {
      ctx.fillText(
        (i + 1).toString(),
        padding - 5,
        padding + i * cellSize + cellSize / 2 + 4
      )
    }

    // Find and highlight max value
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

    // Draw crosshair at max
    ctx.strokeStyle = '#00ff00'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(
      padding + maxCol * cellSize + cellSize / 2,
      padding + maxRow * cellSize + cellSize / 2,
      cellSize * 1.5,
      0,
      Math.PI * 2
    )
    ctx.stroke()

    // Draw coordinates
    ctx.fillStyle = '#00ff00'
    ctx.font = '12px monospace'
    ctx.textAlign = 'center'
    ctx.fillText(
      `[${maxRow + 1}, ${maxCol + 1}]`,
      padding + maxCol * cellSize + cellSize / 2,
      padding + maxRow * cellSize - 10
    )
  }, [currentFrame, config, colorScale])

  return (
    <div className="min-h-screen bg-neural-dark p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <Link href="/" className="text-gray-400 hover:text-white transition-colors">
            ← Back
          </Link>
          <div className="flex items-center gap-4">
            <code className="text-sm text-gray-500">
              Neural Array Analyzer v2.1.0
            </code>
          </div>
        </div>

        <div className="grid lg:grid-cols-4 gap-6">
          {/* Main visualization */}
          <div className="lg:col-span-3 space-y-6">
            <div className="glass-morphism rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-mono font-bold">SIGNAL VISUALIZATION</h2>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-gray-500 font-mono">
                    FPS: {fps} | TIME: {currentFrame?.time.toFixed(3)}s
                  </span>
                  <div className={`w-2 h-2 rounded-full ${status.connected ? 'bg-green-400' : 'bg-red-400'}`} />
                </div>
              </div>
              
              <canvas
                ref={canvasRef}
                width={700}
                height={700}
                className="w-full rounded-lg border border-gray-800"
              />
            </div>

            {/* Statistics panel */}
            <div className="grid md:grid-cols-4 gap-4">
              <div className="glass-morphism rounded-xl p-4">
                <div className="text-xs text-gray-500 font-mono mb-1">MIN</div>
                <div className="text-lg font-mono font-bold text-cyan-400">
                  {channelStats.min.toExponential(3)}
                </div>
              </div>
              <div className="glass-morphism rounded-xl p-4">
                <div className="text-xs text-gray-500 font-mono mb-1">MAX</div>
                <div className="text-lg font-mono font-bold text-cyan-400">
                  {channelStats.max.toExponential(3)}
                </div>
              </div>
              <div className="glass-morphism rounded-xl p-4">
                <div className="text-xs text-gray-500 font-mono mb-1">MEAN</div>
                <div className="text-lg font-mono font-bold text-cyan-400">
                  {channelStats.mean.toExponential(3)}
                </div>
              </div>
              <div className="glass-morphism rounded-xl p-4">
                <div className="text-xs text-gray-500 font-mono mb-1">STD DEV</div>
                <div className="text-lg font-mono font-bold text-cyan-400">
                  {channelStats.std.toExponential(3)}
                </div>
              </div>
            </div>

            {/* Raw data panel */}
            {showRawData && currentFrame && (
              <div className="glass-morphism rounded-2xl p-6">
                <h3 className="text-lg font-mono font-bold mb-4">RAW CHANNEL DATA</h3>
                <div className="bg-neural-darker rounded-lg p-4 max-h-60 overflow-y-auto font-mono text-xs">
                  <pre className="text-gray-400">
                    {currentFrame.data.slice(0, 32).map((val, i) => 
                      `CH${String(i).padStart(4, '0')}: ${val.toFixed(6)}`
                    ).join('\n')}
                    {currentFrame.data.length > 32 && '\n... (showing first 32 channels)'}
                  </pre>
                </div>
              </div>
            )}
          </div>

          {/* Control panel */}
          <div className="space-y-6">
            {/* Connection */}
            <div className="glass-morphism rounded-2xl p-6">
              <h3 className="text-sm font-mono font-bold mb-4 text-gray-400">CONNECTION</h3>
              <div className="space-y-3">
                <div>
                  <label className="text-xs text-gray-500 font-mono block mb-2">WebSocket URL</label>
                  <input
                    type="text"
                    value={serverUrl}
                    onChange={(e) => setServerUrl(e.target.value)}
                    className="w-full px-3 py-2 bg-neural-darker border border-gray-700 rounded text-sm font-mono text-white focus:border-cyan-500 focus:outline-none"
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
                  className={`w-full py-2 rounded font-mono text-sm font-bold transition-all ${
                    status.connected
                      ? 'bg-red-600 hover:bg-red-700'
                      : 'bg-cyan-600 hover:bg-cyan-700'
                  }`}
                >
                  {status.connected ? 'DISCONNECT' : 'CONNECT'}
                </button>
                {status.error && (
                  <div className="text-xs text-red-400 font-mono">{status.error}</div>
                )}
              </div>
            </div>

            {/* Configuration */}
            {config && (
              <div className="glass-morphism rounded-2xl p-6">
                <h3 className="text-sm font-mono font-bold mb-4 text-gray-400">CONFIG</h3>
                <div className="space-y-2 text-xs font-mono">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Channels:</span>
                    <span className="text-white">{config.channelsCoords.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Grid Size:</span>
                    <span className="text-white">{config.gridSize}×{config.gridSize}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Sample Rate:</span>
                    <span className="text-white">{config.fs} Hz</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Batch Size:</span>
                    <span className="text-white">{config.batchSize}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Color scale controls */}
            <div className="glass-morphism rounded-2xl p-6">
              <h3 className="text-sm font-mono font-bold mb-4 text-gray-400">COLOR SCALE</h3>
              <div className="space-y-3">
                <div>
                  <label className="text-xs text-gray-500 font-mono block mb-1">Min</label>
                  <input
                    type="number"
                    step="0.001"
                    value={colorScale.min}
                    onChange={(e) => setColorScale({ ...colorScale, min: parseFloat(e.target.value) })}
                    className="w-full px-3 py-2 bg-neural-darker border border-gray-700 rounded text-sm font-mono text-white focus:border-cyan-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-500 font-mono block mb-1">Max</label>
                  <input
                    type="number"
                    step="0.001"
                    value={colorScale.max}
                    onChange={(e) => setColorScale({ ...colorScale, max: parseFloat(e.target.value) })}
                    className="w-full px-3 py-2 bg-neural-darker border border-gray-700 rounded text-sm font-mono text-white focus:border-cyan-500 focus:outline-none"
                  />
                </div>
                <button
                  onClick={() => setColorScale({ min: -0.02, max: 0.02 })}
                  className="w-full py-2 bg-gray-700 hover:bg-gray-600 rounded text-xs font-mono transition-colors"
                >
                  RESET
                </button>
              </div>
            </div>

            {/* Display options */}
            <div className="glass-morphism rounded-2xl p-6">
              <h3 className="text-sm font-mono font-bold mb-4 text-gray-400">OPTIONS</h3>
              <div className="space-y-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showRawData}
                    onChange={(e) => setShowRawData(e.target.checked)}
                    className="w-4 h-4"
                  />
                  <span className="text-xs font-mono text-gray-300">Show Raw Data</span>
                </label>
              </div>
            </div>

            {/* Signal processing info */}
            <div className="glass-morphism rounded-2xl p-6">
              <h3 className="text-sm font-mono font-bold mb-4 text-gray-400">PROCESSING</h3>
              <div className="space-y-2 text-xs font-mono text-gray-500">
                <div>✓ High-gamma power (70-150Hz)</div>
                <div>✓ Gaussian spatial smoothing</div>
                <div>✓ Temporal averaging (30 FPS)</div>
                <div>✓ Real-time processing</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
