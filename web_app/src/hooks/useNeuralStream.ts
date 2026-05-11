'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
import { NeuralDataProcessor, NeuralConfig } from '@/lib/neuralData'

export interface StreamStatus {
  connected: boolean
  connecting: boolean
  error: string | null
}

export interface NeuralFrame {
  data: number[]
  grid: number[][]
  time: number
}

export function useNeuralStream(serverUrl: string, autoConnect: boolean = true) {
  const [status, setStatus] = useState<StreamStatus>({
    connected: false,
    connecting: false,
    error: null
  })
  const [config, setConfig] = useState<NeuralConfig | null>(null)
  const [currentFrame, setCurrentFrame] = useState<NeuralFrame | null>(null)
  const [fps, setFps] = useState(0)

  const wsRef = useRef<WebSocket | null>(null)
  const processorRef = useRef(new NeuralDataProcessor())
  const frameCountRef = useRef(0)
  const lastFpsUpdateRef = useRef(performance.now())

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      return
    }

    setStatus({ connected: false, connecting: true, error: null })

    try {
      const ws = new WebSocket(serverUrl)
      wsRef.current = ws

      ws.onopen = () => {
        console.log('WebSocket connected')
        setStatus({ connected: true, connecting: false, error: null })
      }

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)

          if (data.type === 'init') {
            const neuralConfig: NeuralConfig = {
              channelsCoords: data.channels_coords.map((c: number[]) => ({ row: c[0], col: c[1] })),
              gridSize: data.grid_size,
              fs: data.fs,
              batchSize: data.batch_size
            }
            setConfig(neuralConfig)
            processorRef.current.setConfig(neuralConfig)
          } else if (data.type === 'sample_batch') {
            processorRef.current.addBatch(
              data.neural_data,
              data.start_time_s,
              data.fs
            )

            if (processorRef.current.shouldProcessFrame()) {
              const frame = processorRef.current.getAveragedFrame()
              if (frame) {
                const power = processorRef.current.computePower(frame.data)
                const grid = processorRef.current.reshapeToGrid(power)
                const smoothed = processorRef.current.gaussianBlur(grid, 1.5)

                setCurrentFrame({
                  data: frame.data,
                  grid: smoothed,
                  time: frame.time
                })

                // Update FPS
                frameCountRef.current++
                const now = performance.now()
                if (now - lastFpsUpdateRef.current >= 1000) {
                  setFps(frameCountRef.current)
                  frameCountRef.current = 0
                  lastFpsUpdateRef.current = now
                }
              }
            }
          }
        } catch (err) {
          console.error('Error parsing message:', err)
        }
      }

      ws.onerror = (error) => {
        console.error('WebSocket error:', error)
        setStatus({ connected: false, connecting: false, error: 'Connection error' })
      }

      ws.onclose = (event) => {
        console.log('WebSocket closed:', event.code, event.reason)
        setStatus({
          connected: false,
          connecting: false,
          error: event.wasClean ? null : 'Connection lost'
        })
      }
    } catch (err) {
      console.error('Failed to create WebSocket:', err)
      setStatus({ connected: false, connecting: false, error: 'Failed to connect' })
    }
  }, [serverUrl])

  const disconnect = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.close()
      wsRef.current = null
    }
  }, [])

  useEffect(() => {
    if (autoConnect) {
      connect()
    }

    return () => {
      disconnect()
    }
  }, [autoConnect, connect, disconnect])

  return {
    status,
    config,
    currentFrame,
    fps,
    connect,
    disconnect
  }
}
