'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { dataLogger } from '@/lib/dataLogger'
import { soundManager, voiceGuide } from '@/lib/sounds'

// Activities
import TargetPractice from '@/components/TargetPractice'
import BubblePop from '@/components/BubblePop'
import PathTracing from '@/components/PathTracing'
import EdgeExplorer from '@/components/EdgeExplorer'
import PrecisionChallenge from '@/components/PrecisionChallenge'
import MissEffect from '@/components/MissEffect'

type Screen = 'intro' | 'mode' | 'welcome' | 'activity' | 'transition' | 'complete'
type Mode = 'quick' | 'standard' | 'thorough'
type Activity = 'target' | 'bubble' | 'path' | 'edge' | 'precision'

interface Settings {
  showScore: boolean
  showStats: boolean
  soundEnabled: boolean
  voiceEnabled: boolean
}

// Fun jokes for transition screens
const transitionJokes = [
  "Why don't scientists trust atoms? Because they make up everything.",
  "I told my wife she was drawing her eyebrows too high. She looked surprised.",
  "Why did the scarecrow win an award? He was outstanding in his field.",
  "I'm reading a book about anti-gravity. It's impossible to put down.",
  "What do you call a fake noodle? An impasta.",
  "Why don't eggs tell jokes? They'd crack each other up.",
  "I used to hate facial hair, but then it grew on me.",
  "What do you call a bear with no teeth? A gummy bear.",
  "Why did the bicycle fall over? It was two-tired.",
  "What do you call a fish without eyes? A fsh.",
  "I'm on a seafood diet. I see food and I eat it.",
  "Why can't you hear a pterodactyl going to the bathroom? Because the p is silent.",
]

const modeConfigs = {
  quick: {
    name: 'Quick',
    time: '1 min',
    activities: ['target', 'path'] as Activity[],
    desc: 'Essential calibration'
  },
  standard: {
    name: 'Standard', 
    time: '2 min',
    activities: ['target', 'bubble', 'path'] as Activity[],
    desc: 'Recommended'
  },
  thorough: {
    name: 'Complete',
    time: '4 min', 
    activities: ['target', 'bubble', 'path', 'edge', 'precision'] as Activity[],
    desc: 'Best accuracy'
  }
}

export default function Home() {
  const [screen, setScreen] = useState<Screen>('intro')
  const [mode, setMode] = useState<Mode>('standard')
  const [currentActivityIndex, setCurrentActivityIndex] = useState(0)
  const [dataStats, setDataStats] = useState({ totalActions: 0, hits: 0, misses: 0, pathsDrawn: 0, totalTrajectoryPoints: 0, avgPointsPerAction: 0 })
  const [liveStats, setLiveStats] = useState({ totalActions: 0, hits: 0, misses: 0, pathsDrawn: 0, totalTrajectoryPoints: 0 })
  const [settings, setSettings] = useState<Settings>({
    showScore: false,
    showStats: false,
    soundEnabled: false,
    voiceEnabled: false
  })
  const [totalScore, setTotalScore] = useState(0)
  const [currentJoke, setCurrentJoke] = useState('')

  const activities = modeConfigs[mode].activities
  const currentActivity = activities[currentActivityIndex]
  const progress = ((currentActivityIndex) / activities.length) * 100

  // Update live stats periodically
  useEffect(() => {
    const interval = setInterval(() => {
      const stats = dataLogger.getSummary()
      setLiveStats({ 
        totalActions: stats.totalActions,
        hits: stats.hits, 
        misses: stats.misses,
        pathsDrawn: stats.pathsDrawn,
        totalTrajectoryPoints: stats.totalTrajectoryPoints
      })
    }, 500)
    return () => clearInterval(interval)
  }, [])

  // Calculate score based on stats
  useEffect(() => {
    if (settings.showScore) {
      // Scoring: hits +10, misses -15
      const score = (liveStats.hits * 10) - (liveStats.misses * 15)
      setTotalScore(Math.max(0, score))
    }
  }, [liveStats, settings.showScore])

  const handleActivityComplete = () => {
    if (currentActivityIndex < activities.length - 1) {
      // Pick a random joke for the transition
      setCurrentJoke(transitionJokes[Math.floor(Math.random() * transitionJokes.length)])
      soundManager.playComplete()
      voiceGuide.activityComplete()
      setScreen('transition')
    } else {
      soundManager.playComplete()
      soundManager.fadeOutMusic(1.5)
      voiceGuide.calibrationComplete()
      setDataStats(dataLogger.getSummary())
      setScreen('complete')
    }
  }

  const continueToNextActivity = () => {
    const nextIndex = currentActivityIndex + 1
    setCurrentActivityIndex(nextIndex)
    voiceGuide.activityIntro(activities[nextIndex])
    setScreen('activity')
  }

  const startCalibration = (selectedMode: Mode) => {
    setMode(selectedMode)
    setCurrentActivityIndex(0)
    dataLogger.reset()
    setScreen('welcome')
  }

  const beginActivities = () => {
    soundManager.setEnabled(settings.soundEnabled)
    voiceGuide.setEnabled(settings.voiceEnabled)
    soundManager.startMusic()
    voiceGuide.welcomeMessage()
    // Slight delay before starting so welcome message can play
    setTimeout(() => {
      voiceGuide.activityIntro(activities[0])
    }, 1500)
    setScreen('activity')
  }

  const downloadJSON = () => {
    const json = dataLogger.exportAsJSON()
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `calibration-${Date.now()}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const downloadCSV = () => {
    const csv = dataLogger.exportAsCSV()
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `calibration-${Date.now()}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  // Intro Screen
  if (screen === 'intro') {
    return (
      <div className="min-h-screen flex flex-col">
        {/* Hero */}
        <section className="flex-1 flex flex-col items-center justify-center px-6 py-16">
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-gray-500 text-sm tracking-widest uppercase mb-6"
          >
            Neural Interface
          </motion.p>
          
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-6xl md:text-8xl font-semibold text-center tracking-tight mb-6"
          >
            Calibration
          </motion.h1>
          
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xl md:text-2xl text-gray-400 text-center max-w-lg mb-12"
          >
            A few minutes to unlock seamless control.
          </motion.p>

          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setScreen('mode')}
            className="px-10 py-4 bg-white text-black text-lg font-medium rounded-full hover:bg-gray-100 transition-colors"
          >
            Get Started
          </motion.button>
        </section>

        {/* How it works */}
        <section className="border-t border-gray-800 py-16 px-6">
          <div className="max-w-2xl mx-auto">
            <motion.h2
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="text-2xl font-semibold text-center mb-10"
            >
              How it works
            </motion.h2>
            
            <div className="space-y-6">
              {[
                { 
                  num: '1', 
                  title: 'You interact naturally', 
                  desc: 'Click targets, trace paths, and hover on objects. Simple activities that feel intuitive.' 
                },
                { 
                  num: '2', 
                  title: 'We capture your patterns', 
                  desc: 'Every movement teaches the system how you control a cursor. Speed, precision, and timing.' 
                },
                { 
                  num: '3', 
                  title: 'Your BCI learns you', 
                  desc: 'This data trains a decoder to translate your brain signals into accurate cursor control.' 
                },
              ].map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + i * 0.1 }}
                  className="flex gap-6"
                >
                  <div className="text-3xl font-light text-gray-600 w-8">{item.num}</div>
                  <div>
                    <h3 className="font-medium mb-1">{item.title}</h3>
                    <p className="text-gray-500 text-sm leading-relaxed">{item.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="border-t border-gray-800 py-16 px-6">
          <div className="max-w-4xl mx-auto grid md:grid-cols-3 gap-8 text-center">
            {[
              { title: 'Adaptive', desc: 'Learns your unique patterns' },
              { title: 'Quick', desc: 'Done in minutes, not hours' },
              { title: 'Precise', desc: 'Captures every nuance' },
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 + i * 0.1 }}
              >
                <h3 className="text-lg font-medium mb-1">{item.title}</h3>
                <p className="text-gray-500 text-sm">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </section>
      </div>
    )
  }

  // Mode Selection
  if (screen === 'mode') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6 py-16">
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={() => setScreen('intro')}
          className="fixed top-8 left-8 text-gray-500 hover:text-white transition-colors"
        >
          ← Back
        </motion.button>

        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-4xl md:text-5xl font-semibold text-center mb-4"
        >
          Choose your session
        </motion.h2>
        
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-gray-400 text-center mb-10"
        >
          More time means better accuracy
        </motion.p>

        {/* Duration modes */}
        <div className="grid md:grid-cols-3 gap-4 max-w-3xl w-full mb-12">
          {(Object.entries(modeConfigs) as [Mode, typeof modeConfigs.quick][]).map(([key, config], i) => (
            <motion.button
              key={key}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.1 }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setMode(key)}
              className={`p-6 rounded-2xl border text-left transition-all ${
                mode === key 
                  ? 'bg-white text-black border-white' 
                  : 'bg-transparent border-gray-700 hover:border-gray-500'
              }`}
            >
              <div className="text-xl font-semibold mb-1">{config.name}</div>
              <div className={`text-sm mb-3 ${mode === key ? 'text-gray-600' : 'text-gray-400'}`}>
                {config.desc}
              </div>
              <div className={`text-sm ${mode === key ? 'text-gray-500' : 'text-gray-500'}`}>
                {config.time} · {config.activities.length} activities
              </div>
            </motion.button>
          ))}
        </div>

        {/* Experience options */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="max-w-md w-full mb-10"
        >
          <h3 className="text-sm text-gray-500 uppercase tracking-widest mb-4 text-center">
            Customize your experience
          </h3>
          
          <div className="space-y-3">
            {/* Gamification toggle */}
            <button
              onClick={() => setSettings(s => ({ ...s, showScore: !s.showScore }))}
              className={`w-full p-4 rounded-xl border text-left flex items-center justify-between transition-all ${
                settings.showScore 
                  ? 'bg-purple-500/20 border-purple-500/50' 
                  : 'bg-transparent border-gray-800 hover:border-gray-700'
              }`}
            >
              <div>
                <div className="font-medium">Scoring Mode</div>
                <div className="text-sm text-gray-500">Earn points for accuracy and speed</div>
              </div>
              <div className={`w-12 h-7 rounded-full p-1 transition-colors ${
                settings.showScore ? 'bg-purple-500' : 'bg-gray-700'
              }`}>
                <div className={`w-5 h-5 rounded-full bg-white transition-transform ${
                  settings.showScore ? 'translate-x-5' : 'translate-x-0'
                }`} />
              </div>
            </button>

            {/* Live stats toggle */}
            <button
              onClick={() => setSettings(s => ({ ...s, showStats: !s.showStats }))}
              className={`w-full p-4 rounded-xl border text-left flex items-center justify-between transition-all ${
                settings.showStats 
                  ? 'bg-blue-500/20 border-blue-500/50' 
                  : 'bg-transparent border-gray-800 hover:border-gray-700'
              }`}
            >
              <div>
                <div className="font-medium">Live Stats</div>
                <div className="text-sm text-gray-500">Show real-time data collection metrics</div>
              </div>
              <div className={`w-12 h-7 rounded-full p-1 transition-colors ${
                settings.showStats ? 'bg-blue-500' : 'bg-gray-700'
              }`}>
                <div className={`w-5 h-5 rounded-full bg-white transition-transform ${
                  settings.showStats ? 'translate-x-5' : 'translate-x-0'
                }`} />
              </div>
            </button>

            {/* Sound toggle */}
            <button
              onClick={() => setSettings(s => ({ ...s, soundEnabled: !s.soundEnabled }))}
              className={`w-full p-4 rounded-xl border text-left flex items-center justify-between transition-all ${
                settings.soundEnabled 
                  ? 'bg-green-500/20 border-green-500/50' 
                  : 'bg-transparent border-gray-800 hover:border-gray-700'
              }`}
            >
              <div>
                <div className="font-medium">Sound Effects</div>
                <div className="text-sm text-gray-500">Music and feedback sounds</div>
              </div>
              <div className={`w-12 h-7 rounded-full p-1 transition-colors ${
                settings.soundEnabled ? 'bg-green-500' : 'bg-gray-700'
              }`}>
                <div className={`w-5 h-5 rounded-full bg-white transition-transform ${
                  settings.soundEnabled ? 'translate-x-5' : 'translate-x-0'
                }`} />
              </div>
            </button>

            {/* Voice guidance toggle */}
            <button
              onClick={() => setSettings(s => ({ ...s, voiceEnabled: !s.voiceEnabled }))}
              className={`w-full p-4 rounded-xl border text-left flex items-center justify-between transition-all ${
                settings.voiceEnabled 
                  ? 'bg-orange-500/20 border-orange-500/50' 
                  : 'bg-transparent border-gray-800 hover:border-gray-700'
              }`}
            >
              <div>
                <div className="font-medium">Voice Guidance</div>
                <div className="text-sm text-gray-500">Spoken instructions and feedback</div>
              </div>
              <div className={`w-12 h-7 rounded-full p-1 transition-colors ${
                settings.voiceEnabled ? 'bg-orange-500' : 'bg-gray-700'
              }`}>
                <div className={`w-5 h-5 rounded-full bg-white transition-transform ${
                  settings.voiceEnabled ? 'translate-x-5' : 'translate-x-0'
                }`} />
              </div>
            </button>
          </div>

          {/* Quick presets */}
          <div className="flex gap-2 mt-4 justify-center">
            <button
              onClick={() => setSettings({ showScore: false, showStats: false, soundEnabled: false, voiceEnabled: false })}
              className="px-4 py-2 text-xs text-gray-500 hover:text-white transition-colors"
            >
              Minimal
            </button>
            <span className="text-gray-700">·</span>
            <button
              onClick={() => setSettings({ showScore: true, showStats: false, soundEnabled: true, voiceEnabled: false })}
              className="px-4 py-2 text-xs text-gray-500 hover:text-white transition-colors"
            >
              Gamer
            </button>
            <span className="text-gray-700">·</span>
            <button
              onClick={() => setSettings({ showScore: false, showStats: true, soundEnabled: false, voiceEnabled: false })}
              className="px-4 py-2 text-xs text-gray-500 hover:text-white transition-colors"
            >
              Technical
            </button>
            <span className="text-gray-700">·</span>
            <button
              onClick={() => setSettings({ showScore: false, showStats: false, soundEnabled: true, voiceEnabled: true })}
              className="px-4 py-2 text-xs text-gray-500 hover:text-white transition-colors"
            >
              Accessible
            </button>
          </div>
        </motion.div>

        {/* Start button */}
        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => startCalibration(mode)}
          className="px-12 py-4 bg-white text-black text-lg font-medium rounded-full hover:bg-gray-100 transition-colors"
        >
          Start Calibration
        </motion.button>
      </div>
    )
  }

  // Welcome Screen (Apple-style onboarding)
  if (screen === 'welcome') {
    const welcomeSteps = [
      {
        icon: (
          <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
          </svg>
        ),
        title: 'Click and Move',
        desc: 'Interact with targets using clicks, hovers, and gestures'
      },
      {
        icon: (
          <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
        ),
        title: 'We Learn Your Patterns',
        desc: 'Every action helps build your unique neural profile'
      },
      {
        icon: (
          <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        ),
        title: 'Unlock Seamless Control',
        desc: 'Your BCI will translate thoughts into precise actions'
      }
    ]

    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="max-w-lg w-full text-center"
        >
          {/* Welcome title */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-4"
          >
            <span className="text-sm text-gray-500 uppercase tracking-widest">Welcome to</span>
          </motion.div>
          
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-5xl md:text-6xl font-semibold mb-3"
          >
            Calibration
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-gray-400 mb-12"
          >
            {modeConfigs[mode].name} session · {modeConfigs[mode].activities.length} activities
          </motion.p>

          {/* Steps */}
          <div className="space-y-6 mb-12">
            {welcomeSteps.map((step, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + i * 0.15 }}
                className="flex items-center gap-5 text-left"
              >
                <div className="text-white/80 flex-shrink-0">
                  {step.icon}
                </div>
                <div>
                  <h3 className="font-medium text-white">{step.title}</h3>
                  <p className="text-sm text-gray-500">{step.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Tips */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9 }}
            className="mb-10 p-4 rounded-xl bg-gray-900/50 border border-gray-800"
          >
            <p className="text-sm text-gray-400">
              <span className="text-white font-medium">Tip:</span> Move naturally and stay relaxed. There are no wrong answers.
            </p>
          </motion.div>

          {/* Begin button */}
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={beginActivities}
            className="px-12 py-4 bg-white text-black text-lg font-medium rounded-full hover:bg-gray-100 transition-colors"
          >
            Begin
          </motion.button>

          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.1 }}
            onClick={() => setScreen('mode')}
            className="block mx-auto mt-4 text-sm text-gray-600 hover:text-white transition-colors"
          >
            Go back
          </motion.button>
        </motion.div>
      </div>
    )
  }

  // Activity Screen
  if (screen === 'activity') {
    return (
      <div className="min-h-screen">
        {/* Progress bar */}
        <div className="fixed top-0 left-0 right-0 h-1 bg-gray-900 z-50">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            className="h-full bg-white"
            transition={{ duration: 0.3 }}
          />
        </div>

        {/* Score display (if enabled) */}
        {settings.showScore && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="fixed top-6 right-6 z-50"
          >
            <div className="bg-purple-500/20 border border-purple-500/30 rounded-2xl px-5 py-3 backdrop-blur">
              <div className="text-xs text-purple-300 uppercase tracking-wider mb-1">Score</div>
              <div className="text-2xl font-semibold text-white">{totalScore.toLocaleString()}</div>
            </div>
          </motion.div>
        )}

        {/* Live stats (if enabled) */}
        {settings.showStats && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed bottom-6 right-6 z-50"
          >
            <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl px-4 py-3 backdrop-blur text-right">
              <div className="text-xs text-blue-300 uppercase tracking-wider mb-2">Live Data</div>
              <div className="text-sm text-gray-300 space-y-1">
                <div>{liveStats.hits} <span className="text-green-400">hits</span></div>
                <div>{liveStats.misses} <span className="text-red-400">misses</span></div>
                <div>{liveStats.totalTrajectoryPoints.toLocaleString()} <span className="text-gray-500">cursor points</span></div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Activity indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed bottom-6 left-6 text-xs text-gray-600 z-50"
        >
          {currentActivityIndex + 1} of {activities.length}
        </motion.div>

        {/* Miss effect overlay */}
        <MissEffect />

        {/* Render current activity */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentActivity}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            {currentActivity === 'target' && <TargetPractice onComplete={handleActivityComplete} />}
            {currentActivity === 'bubble' && <BubblePop onComplete={handleActivityComplete} />}
            {currentActivity === 'path' && <PathTracing onComplete={handleActivityComplete} />}
            {currentActivity === 'edge' && <EdgeExplorer onComplete={handleActivityComplete} />}
            {currentActivity === 'precision' && <PrecisionChallenge onComplete={handleActivityComplete} />}
          </motion.div>
        </AnimatePresence>
      </div>
    )
  }

  // Transition Screen (between activities)
  if (screen === 'transition') {
    const activityNames: Record<Activity, string> = {
      target: 'Target Practice',
      bubble: 'Bubble Pop',
      path: 'Path Tracing',
      edge: 'Edge Explorer',
      precision: 'Precision Challenge'
    }
    
    const completedActivity = activities[currentActivityIndex]
    const nextActivity = activities[currentActivityIndex + 1]
    const progressPercent = ((currentActivityIndex + 1) / activities.length) * 100

    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="max-w-md w-full text-center"
        >
          {/* Checkmark */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', delay: 0.1 }}
            className="w-16 h-16 mx-auto mb-6 rounded-full bg-green-500/20 border border-green-500/30 flex items-center justify-center"
          >
            <svg className="w-8 h-8 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </motion.div>

          {/* Completed message */}
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-gray-500 text-sm uppercase tracking-widest mb-2"
          >
            {activityNames[completedActivity]} complete
          </motion.p>

          {/* Progress */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="mb-8"
          >
            <div className="text-4xl font-semibold text-white mb-2">
              {currentActivityIndex + 1} of {activities.length}
            </div>
            <div className="w-full h-1 bg-gray-800 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progressPercent}%` }}
                transition={{ delay: 0.4, duration: 0.5 }}
                className="h-full bg-white"
              />
            </div>
          </motion.div>

          {/* Joke */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5, type: 'spring' }}
            className="mb-12"
          >
            <p className="text-2xl md:text-3xl text-white font-medium leading-relaxed">
              "{currentJoke}"
            </p>
          </motion.div>

          {/* Next up */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            className="text-sm text-gray-600 mb-4"
          >
            Next up: <span className="text-gray-400">{activityNames[nextActivity]}</span>
          </motion.p>

          {/* Continue button */}
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={continueToNextActivity}
            className="px-10 py-4 bg-white text-black text-lg font-medium rounded-full hover:bg-gray-100 transition-colors"
          >
            Continue
          </motion.button>
        </motion.div>
      </div>
    )
  }

  // Complete Screen
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full text-center"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', delay: 0.2 }}
          className="w-20 h-20 mx-auto mb-6 rounded-full bg-green-500 flex items-center justify-center"
        >
          <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
          </svg>
        </motion.div>
        
        <h1 className="text-4xl font-semibold mb-3">You're all set</h1>
        
        <p className="text-lg text-gray-400 mb-8">
          Calibration data ready for export
        </p>

        {/* Final Score (if scoring was enabled) */}
        {settings.showScore && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
            className="mb-8 p-6 rounded-2xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-purple-500/30"
          >
            <div className="text-sm text-purple-300 uppercase tracking-wider mb-2">Final Score</div>
            <div className="text-5xl font-bold text-white">{totalScore.toLocaleString()}</div>
          </motion.div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 mb-6 p-6 rounded-2xl bg-gray-900/50 border border-gray-800">
          <div>
            <div className="text-3xl font-semibold text-green-400">{dataStats.hits}</div>
            <div className="text-xs text-gray-500 mt-1">Hits</div>
          </div>
          <div>
            <div className="text-3xl font-semibold text-red-400">{dataStats.misses}</div>
            <div className="text-xs text-gray-500 mt-1">Misses</div>
          </div>
        </div>
        
        <p className="text-sm text-gray-500 mb-6">
          {dataStats.pathsDrawn > 0 && `${dataStats.pathsDrawn} paths drawn · `}
          {dataStats.totalTrajectoryPoints.toLocaleString()} cursor points captured
        </p>

        {/* Export */}
        <div className="space-y-3 mb-8">
          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            onClick={downloadJSON}
            className="w-full px-6 py-4 bg-white text-black font-medium rounded-full hover:bg-gray-100 transition-colors"
          >
            Download JSON
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            onClick={downloadCSV}
            className="w-full px-6 py-4 bg-gray-900 border border-gray-700 font-medium rounded-full hover:bg-gray-800 transition-colors"
          >
            Download CSV
          </motion.button>
        </div>

        <button
          onClick={() => {
            soundManager.stopMusic()
            dataLogger.reset()
            setScreen('intro')
            setCurrentActivityIndex(0)
            setTotalScore(0)
          }}
          className="text-gray-500 hover:text-white transition-colors text-sm"
        >
          Start over
        </button>
      </motion.div>
    </div>
  )
}
