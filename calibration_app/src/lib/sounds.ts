// Sound effects using Web Audio API

// Voice guidance using Web Speech API
class VoiceGuide {
  private enabled: boolean = false
  private synth: SpeechSynthesis | null = null
  private voice: SpeechSynthesisVoice | null = null

  constructor() {
    if (typeof window !== 'undefined') {
      this.synth = window.speechSynthesis
      // Try to get a good voice after voices are loaded
      this.loadVoice()
    }
  }

  private loadVoice() {
    if (!this.synth) return
    
    const setVoice = () => {
      const voices = this.synth!.getVoices()
      // Prefer a natural sounding English voice
      this.voice = voices.find(v => v.name.includes('Samantha')) ||
                   voices.find(v => v.name.includes('Google') && v.lang.startsWith('en')) ||
                   voices.find(v => v.lang.startsWith('en-US')) ||
                   voices.find(v => v.lang.startsWith('en')) ||
                   voices[0]
    }
    
    setVoice()
    this.synth.onvoiceschanged = setVoice
  }

  setEnabled(enabled: boolean) {
    this.enabled = enabled
    if (!enabled && this.synth) {
      this.synth.cancel()
    }
  }

  speak(text: string, priority: boolean = false) {
    if (!this.enabled || !this.synth) return
    
    if (priority) {
      this.synth.cancel()
    }
    
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.rate = 0.95
    utterance.pitch = 1
    utterance.volume = 0.9
    if (this.voice) {
      utterance.voice = this.voice
    }
    
    this.synth.speak(utterance)
  }

  // Pre-defined messages
  welcomeMessage() {
    this.speak("Welcome to calibration. Let's get started.", true)
  }

  activityIntro(activity: string) {
    const intros: Record<string, string> = {
      'target': "Click the white targets as they appear.",
      'bubble': "Pop the bubbles by clicking or hovering over them.",
      'path': "Draw anything you like on the canvas.",
      'edge': "Click the highlighted targets around the screen.",
      'precision': "Click the small targets. Be precise!"
    }
    this.speak(intros[activity] || "Complete this activity.", true)
  }

  activityComplete() {
    const messages = [
      "Nice work!",
      "Great job!",
      "Well done!",
      "Excellent!",
      "Perfect!"
    ]
    this.speak(messages[Math.floor(Math.random() * messages.length)])
  }

  calibrationComplete() {
    this.speak("Calibration complete. Your data is ready to export.", true)
  }

  miss() {
    // Occasional gentle reminder on miss (not every time)
    if (Math.random() < 0.3) {
      const messages = ["Keep going.", "You got this.", "Try again."]
      this.speak(messages[Math.floor(Math.random() * messages.length)])
    }
  }
}

export const voiceGuide = new VoiceGuide()

class SoundManager {
  private audioContext: AudioContext | null = null
  private musicGain: GainNode | null = null
  private musicOscillators: OscillatorNode[] = []
  private isPlaying: boolean = false
  private enabled: boolean = true

  private getContext(): AudioContext {
    if (!this.audioContext) {
      this.audioContext = new AudioContext()
    }
    return this.audioContext
  }

  setEnabled(enabled: boolean) {
    this.enabled = enabled
    if (!enabled) {
      this.stopMusic()
    }
  }

  // Play a hit/success sound - pleasant ascending tone
  playHit() {
    if (!this.enabled) return
    const ctx = this.getContext()
    
    const oscillator = ctx.createOscillator()
    const gain = ctx.createGain()
    
    oscillator.connect(gain)
    gain.connect(ctx.destination)
    
    oscillator.type = 'sine'
    oscillator.frequency.setValueAtTime(520, ctx.currentTime)
    oscillator.frequency.exponentialRampToValueAtTime(780, ctx.currentTime + 0.1)
    
    gain.gain.setValueAtTime(0.3, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15)
    
    oscillator.start(ctx.currentTime)
    oscillator.stop(ctx.currentTime + 0.15)
  }

  // Play a miss sound - lower descending tone
  playMiss() {
    if (!this.enabled) return
    const ctx = this.getContext()
    
    const oscillator = ctx.createOscillator()
    const gain = ctx.createGain()
    
    oscillator.connect(gain)
    gain.connect(ctx.destination)
    
    oscillator.type = 'sine'
    oscillator.frequency.setValueAtTime(300, ctx.currentTime)
    oscillator.frequency.exponentialRampToValueAtTime(150, ctx.currentTime + 0.2)
    
    gain.gain.setValueAtTime(0.25, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2)
    
    oscillator.start(ctx.currentTime)
    oscillator.stop(ctx.currentTime + 0.2)
  }

  // Play a pop sound for bubbles
  playPop() {
    if (!this.enabled) return
    const ctx = this.getContext()
    
    const oscillator = ctx.createOscillator()
    const gain = ctx.createGain()
    
    oscillator.connect(gain)
    gain.connect(ctx.destination)
    
    oscillator.type = 'sine'
    oscillator.frequency.setValueAtTime(600, ctx.currentTime)
    oscillator.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.08)
    
    gain.gain.setValueAtTime(0.2, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.08)
    
    oscillator.start(ctx.currentTime)
    oscillator.stop(ctx.currentTime + 0.08)
  }

  // Play completion sound - triumphant chord
  playComplete() {
    if (!this.enabled) return
    const ctx = this.getContext()
    
    const frequencies = [523.25, 659.25, 783.99] // C5, E5, G5 chord
    
    frequencies.forEach((freq, i) => {
      const oscillator = ctx.createOscillator()
      const gain = ctx.createGain()
      
      oscillator.connect(gain)
      gain.connect(ctx.destination)
      
      oscillator.type = 'sine'
      oscillator.frequency.setValueAtTime(freq, ctx.currentTime)
      
      gain.gain.setValueAtTime(0, ctx.currentTime)
      gain.gain.linearRampToValueAtTime(0.15, ctx.currentTime + 0.05 + i * 0.05)
      gain.gain.linearRampToValueAtTime(0.1, ctx.currentTime + 0.3)
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.8)
      
      oscillator.start(ctx.currentTime + i * 0.05)
      oscillator.stop(ctx.currentTime + 0.8)
    })
  }

  // Minecraft-style calm ambient music
  startMusic() {
    if (!this.enabled || this.isPlaying) return
    const ctx = this.getContext()
    
    this.isPlaying = true
    this.musicGain = ctx.createGain()
    this.musicGain.connect(ctx.destination)
    this.musicGain.gain.setValueAtTime(0.18, ctx.currentTime)
    
    // Soft pad for atmosphere
    const padFreqs = [130.81, 196.00, 261.63] // C3, G3, C4
    padFreqs.forEach(freq => {
      const osc = ctx.createOscillator()
      const filter = ctx.createBiquadFilter()
      const oscGain = ctx.createGain()
      
      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, ctx.currentTime)
      
      filter.type = 'lowpass'
      filter.frequency.setValueAtTime(800, ctx.currentTime)
      
      oscGain.gain.setValueAtTime(0.12, ctx.currentTime)
      
      osc.connect(filter)
      filter.connect(oscGain)
      oscGain.connect(this.musicGain!)
      
      osc.start()
      this.musicOscillators.push(osc)
    })
    
    // Play gentle melody notes like Minecraft piano
    this.playMelody(ctx)
  }

  private melodyInterval: number | null = null
  
  private playMelody(ctx: AudioContext) {
    // Minecraft-style pentatonic melody notes (C major pentatonic, octave 4-5)
    const melodyNotes = [
      523.25,  // C5
      587.33,  // D5
      659.25,  // E5
      783.99,  // G5
      880.00,  // A5
      659.25,  // E5
      523.25,  // C5
      783.99,  // G5
      880.00,  // A5
      659.25,  // E5
      587.33,  // D5
      523.25,  // C5
      392.00,  // G4
      440.00,  // A4
      523.25,  // C5
      659.25,  // E5
    ]
    
    let noteIndex = 0
    
    const playNote = () => {
      if (!this.isPlaying || !this.musicGain) return
      
      const freq = melodyNotes[noteIndex]
      noteIndex = (noteIndex + 1) % melodyNotes.length
      
      // Soft piano-like tone
      const osc = ctx.createOscillator()
      const osc2 = ctx.createOscillator()
      const gain = ctx.createGain()
      const filter = ctx.createBiquadFilter()
      
      // Main tone
      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, ctx.currentTime)
      
      // Slight detune for warmth
      osc2.type = 'sine'
      osc2.frequency.setValueAtTime(freq * 2, ctx.currentTime) // Octave up, quieter
      
      filter.type = 'lowpass'
      filter.frequency.setValueAtTime(2000, ctx.currentTime)
      filter.frequency.exponentialRampToValueAtTime(500, ctx.currentTime + 2)
      
      // Piano-like envelope
      gain.gain.setValueAtTime(0, ctx.currentTime)
      gain.gain.linearRampToValueAtTime(0.15, ctx.currentTime + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + 0.3)
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 2.5)
      
      osc.connect(filter)
      osc2.connect(filter)
      filter.connect(gain)
      gain.connect(this.musicGain!)
      
      osc.start(ctx.currentTime)
      osc2.start(ctx.currentTime)
      osc.stop(ctx.currentTime + 2.5)
      osc2.stop(ctx.currentTime + 2.5)
    }
    
    // Play first note
    playNote()
    
    // Schedule notes with varying intervals (more organic feel)
    const scheduleNext = () => {
      if (!this.isPlaying) return
      
      // Random interval between 1.5 and 3 seconds (like Minecraft's sparse notes)
      const interval = 1500 + Math.random() * 1500
      this.melodyInterval = window.setTimeout(() => {
        playNote()
        scheduleNext()
      }, interval)
    }
    
    scheduleNext()
  }

  // Stop background music
  stopMusic() {
    if (!this.isPlaying) return
    
    if (this.melodyInterval) {
      clearTimeout(this.melodyInterval)
      this.melodyInterval = null
    }
    
    this.musicOscillators.forEach(osc => {
      try {
        osc.stop()
      } catch (e) {
        // Already stopped
      }
    })
    this.musicOscillators = []
    this.isPlaying = false
  }

  // Fade out music
  fadeOutMusic(duration: number = 1) {
    if (!this.isPlaying || !this.musicGain || !this.audioContext) return
    
    const ctx = this.audioContext
    this.musicGain.gain.linearRampToValueAtTime(0, ctx.currentTime + duration)
    
    setTimeout(() => {
      this.stopMusic()
    }, duration * 1000)
  }
}

export const soundManager = new SoundManager()
