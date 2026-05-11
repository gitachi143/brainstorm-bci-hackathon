'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { useEffect, useState } from 'react'

export default function Home() {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY })
    }
    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [])

  const personas = [
    {
      name: 'Gamer Mode',
      description: 'Competitive visualization with real-time stats and performance metrics',
      href: '/visualize/gamer',
      icon: '🎮',
      color: 'from-purple-500 to-pink-500',
      features: ['Real-time FPS', 'Score tracking', 'Leaderboards']
    },
    {
      name: 'Tech Pro',
      description: 'Advanced signal processing with full control and technical insights',
      href: '/visualize/tech',
      icon: '⚡',
      color: 'from-blue-500 to-cyan-500',
      features: ['Signal analysis', 'Raw data access', 'Custom filters']
    },
    {
      name: 'Simple & Clean',
      description: 'Elegant minimalist view focused on what matters most',
      href: '/visualize/simple',
      icon: '✨',
      color: 'from-emerald-500 to-teal-500',
      features: ['Easy to read', 'Clear guidance', 'Zero clutter']
    }
  ]

  return (
    <main className="min-h-screen relative overflow-hidden">
      {/* Animated background gradient */}
      <div className="fixed inset-0 z-0">
        <div 
          className="absolute w-[500px] h-[500px] rounded-full blur-3xl opacity-20 bg-purple-500"
          style={{
            left: mousePosition.x - 250,
            top: mousePosition.y - 250,
            transition: 'all 0.3s ease-out'
          }}
        />
        <div className="absolute top-20 right-20 w-96 h-96 rounded-full blur-3xl opacity-10 bg-blue-500 animate-pulse-slow" />
        <div className="absolute bottom-20 left-20 w-96 h-96 rounded-full blur-3xl opacity-10 bg-pink-500 animate-pulse-slow" />
      </div>

      {/* Content */}
      <div className="relative z-10">
        {/* Hero Section */}
        <section className="min-h-screen flex flex-col items-center justify-center px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center max-w-5xl mx-auto"
          >
            {/* Logo/Badge */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-morphism mb-8"
            >
              <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <span className="text-sm text-gray-300">BrainStorm 2026 • Track 2</span>
            </motion.div>

            {/* Main headline */}
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.8 }}
              className="text-6xl md:text-8xl font-bold mb-6 tracking-tight"
            >
              <span className="text-gradient">Neural</span>
              <br />
              <span className="text-white">Compass</span>
            </motion.h1>

            {/* Subtitle */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.8 }}
              className="text-xl md:text-2xl text-gray-400 mb-12 max-w-3xl mx-auto text-balance"
            >
              Real-time neural array placement guidance system.
              <br />
              Visualize brain activity like never before.
            </motion.p>

            {/* CTA Button */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7, duration: 0.8 }}
              className="flex flex-col sm:flex-row gap-4 justify-center items-center"
            >
              <a
                href="#personas"
                className="group px-8 py-4 bg-gradient-to-r from-purple-600 to-blue-600 rounded-full text-white font-semibold hover:scale-105 transition-transform duration-300 flex items-center gap-2 neural-glow"
              >
                Choose Your Experience
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </a>
              <a
                href="#about"
                className="px-8 py-4 glass-morphism rounded-full text-white font-semibold hover:scale-105 transition-transform duration-300"
              >
                Learn More
              </a>
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9, duration: 0.8 }}
              className="mt-20 grid grid-cols-3 gap-8 max-w-2xl mx-auto"
            >
              {[
                { value: '1024', label: 'Channels' },
                { value: '500Hz', label: 'Sample Rate' },
                { value: '<50ms', label: 'Latency' }
              ].map((stat, i) => (
                <div key={i} className="text-center">
                  <div className="text-3xl font-bold text-gradient">{stat.value}</div>
                  <div className="text-sm text-gray-500 mt-1">{stat.label}</div>
                </div>
              ))}
            </motion.div>
          </motion.div>

          {/* Scroll indicator */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2 }}
            className="absolute bottom-10 left-1/2 -translate-x-1/2"
          >
            <div className="w-6 h-10 border-2 border-gray-600 rounded-full flex justify-center p-1">
              <motion.div
                animate={{ y: [0, 12, 0] }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className="w-1.5 h-1.5 bg-gradient-to-b from-purple-500 to-blue-500 rounded-full"
              />
            </div>
          </motion.div>
        </section>

        {/* Personas Section */}
        <section id="personas" className="min-h-screen flex items-center justify-center px-6 py-20">
          <div className="max-w-7xl mx-auto w-full">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <h2 className="text-5xl md:text-6xl font-bold mb-4">
                Choose Your <span className="text-gradient">Style</span>
              </h2>
              <p className="text-xl text-gray-400">
                Every surgeon is different. Pick the visualization that fits you best.
              </p>
            </motion.div>

            <div className="grid md:grid-cols-3 gap-8">
              {personas.map((persona, index) => (
                <motion.div
                  key={persona.name}
                  initial={{ opacity: 0, y: 50 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.2, duration: 0.8 }}
                  viewport={{ once: true }}
                >
                  <Link href={persona.href}>
                    <div className="group h-full p-8 glass-morphism rounded-3xl hover:scale-105 transition-all duration-300 cursor-pointer">
                      <div className={`text-6xl mb-6 group-hover:scale-110 transition-transform duration-300`}>
                        {persona.icon}
                      </div>
                      
                      <div className={`inline-block px-4 py-2 rounded-full bg-gradient-to-r ${persona.color} mb-4`}>
                        <span className="text-white font-semibold text-sm">{persona.name}</span>
                      </div>
                      
                      <p className="text-gray-300 mb-6 text-lg">
                        {persona.description}
                      </p>
                      
                      <ul className="space-y-2">
                        {persona.features.map((feature, i) => (
                          <li key={i} className="flex items-center gap-2 text-gray-400">
                            <div className="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-purple-500 to-blue-500" />
                            {feature}
                          </li>
                        ))}
                      </ul>
                      
                      <div className="mt-8 flex items-center gap-2 text-purple-400 group-hover:gap-4 transition-all">
                        <span>Launch</span>
                        <span className="group-hover:translate-x-1 transition-transform">→</span>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* About Section */}
        <section id="about" className="min-h-screen flex items-center justify-center px-6 py-20">
          <div className="max-w-5xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <h2 className="text-5xl md:text-6xl font-bold mb-4">
                The <span className="text-gradient">Challenge</span>
              </h2>
              <p className="text-xl text-gray-400 max-w-3xl mx-auto">
                Guide neurosurgeons to place BCI arrays over optimal brain regions with precision and confidence.
              </p>
            </motion.div>

            <div className="grid md:grid-cols-2 gap-8">
              {[
                {
                  title: 'Real-Time Processing',
                  description: 'Process 1024 channels of neural data at 500Hz with minimal latency',
                  icon: '⚡'
                },
                {
                  title: 'Surgical Precision',
                  description: 'Identify hotspots of neural activity with millimeter-level accuracy',
                  icon: '🎯'
                },
                {
                  title: 'OR-Ready Design',
                  description: 'High contrast, readable from 6 feet, designed for high-pressure environments',
                  icon: '🏥'
                },
                {
                  title: 'Intuitive Guidance',
                  description: 'Clear directional cues and confidence indicators for optimal placement',
                  icon: '🧭'
                }
              ].map((feature, index) => (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1, duration: 0.8 }}
                  viewport={{ once: true }}
                  className="p-6 glass-morphism rounded-2xl"
                >
                  <div className="text-4xl mb-4">{feature.icon}</div>
                  <h3 className="text-2xl font-bold mb-2">{feature.title}</h3>
                  <p className="text-gray-400">{feature.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="py-12 px-6 border-t border-gray-800">
          <div className="max-w-7xl mx-auto text-center">
            <p className="text-gray-500">
              Built for BrainStorm 2026 • Track 2: The "Compass" Challenge
            </p>
            <p className="text-gray-600 mt-2 text-sm">
              Precision Neuroscience • Layer7 Micro-ECoG Array
            </p>
          </div>
        </footer>
      </div>
    </main>
  )
}
