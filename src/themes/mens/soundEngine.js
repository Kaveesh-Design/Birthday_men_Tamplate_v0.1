/**
 * Web Audio API celebration sound engine.
 * Synthesizes soft ambient music, balloon pops, firework launches/explosions,
 * and a warm birthday reveal chime with zero external audio file dependencies.
 * Respects browser autoplay restrictions: AudioContext only starts on user gesture.
 */
class CelebrationSoundEngine {
  constructor() {
    this.ctx = null
    this.masterGain = null
    this.musicGain = null
    this.sfxGain = null
    this.isEnabled = false
    this.isMusicPlaying = false
    this.musicTimer = null
    this.chordIndex = 0
    this.noiseBuffer = null
  }

  ensureContext() {
    if (typeof window === 'undefined') return null
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext
      if (!AudioCtx) return null
      this.ctx = new AudioCtx()
      this.masterGain = this.ctx.createGain()
      this.masterGain.gain.value = 0.72
      this.masterGain.connect(this.ctx.destination)

      this.musicGain = this.ctx.createGain()
      this.musicGain.gain.value = 0.28
      this.musicGain.connect(this.masterGain)

      this.sfxGain = this.ctx.createGain()
      this.sfxGain.gain.value = 0.85
      this.sfxGain.connect(this.masterGain)

      // Pre-generate white noise buffer for firework booms and balloon pops
      const bufferSize = this.ctx.sampleRate * 2
      this.noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate)
      const data = this.noiseBuffer.getChannelData(0)
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {})
    }
    return this.ctx
  }

  setEnabled(enabled) {
    this.isEnabled = enabled
    if (enabled) {
      this.ensureContext()
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime)
        this.masterGain.gain.setTargetAtTime(0.72, this.ctx.currentTime, 0.08)
      }
    } else if (this.masterGain && this.ctx) {
      this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime)
      this.masterGain.gain.setTargetAtTime(0.0, this.ctx.currentTime, 0.06)
    }
  }

  setMusicVolume(volume) {
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(Math.max(0, Math.min(1, volume)) * 0.45, this.ctx.currentTime, 0.08)
    }
  }

  playBalloonPop(pitchScale = 1) {
    if (!this.isEnabled) return
    const ctx = this.ensureContext()
    if (!ctx || !this.noiseBuffer) return

    const now = ctx.currentTime

    // Crisp transient noise burst
    const noise = ctx.createBufferSource()
    noise.buffer = this.noiseBuffer
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(1100 * pitchScale, now)
    filter.frequency.exponentialRampToValueAtTime(220 * pitchScale, now + 0.09)
    filter.Q.value = 1.6

    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.32, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11)

    noise.connect(filter)
    filter.connect(gain)
    gain.connect(this.sfxGain)
    noise.start(now)
    noise.stop(now + 0.13)

    // Soft resonant thump
    const osc = ctx.createOscillator()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(210 * pitchScale, now)
    osc.frequency.exponentialRampToValueAtTime(55, now + 0.09)
    const oscGain = ctx.createGain()
    oscGain.gain.setValueAtTime(0.24, now)
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.1)
    osc.connect(oscGain)
    oscGain.connect(this.sfxGain)
    osc.start(now)
    osc.stop(now + 0.11)
  }

  playWhooshLaunch() {
    if (!this.isEnabled) return
    const ctx = this.ensureContext()
    if (!ctx || !this.noiseBuffer) return

    const now = ctx.currentTime
    const noise = ctx.createBufferSource()
    noise.buffer = this.noiseBuffer

    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(240, now)
    filter.frequency.exponentialRampToValueAtTime(1500, now + 0.45)
    filter.Q.value = 2.4

    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.001, now)
    gain.gain.linearRampToValueAtTime(0.11, now + 0.12)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55)

    noise.connect(filter)
    filter.connect(gain)
    gain.connect(this.sfxGain)
    noise.start(now)
    noise.stop(now + 0.58)
  }

  playFireworkExplosion(intensity = 1) {
    if (!this.isEnabled) return
    const ctx = this.ensureContext()
    if (!ctx || !this.noiseBuffer) return

    const now = ctx.currentTime

    // Low boom
    const noise = ctx.createBufferSource()
    noise.buffer = this.noiseBuffer

    const lowpass = ctx.createBiquadFilter()
    lowpass.type = 'lowpass'
    lowpass.frequency.setValueAtTime(950 * intensity, now)
    lowpass.frequency.exponentialRampToValueAtTime(95, now + 0.9)

    const boomGain = ctx.createGain()
    boomGain.gain.setValueAtTime(0.001, now)
    boomGain.gain.linearRampToValueAtTime(0.28 * intensity, now + 0.018)
    boomGain.gain.exponentialRampToValueAtTime(0.001, now + 1.05)

    noise.connect(lowpass)
    lowpass.connect(boomGain)
    boomGain.connect(this.sfxGain)
    noise.start(now)
    noise.stop(now + 1.1)

    // Subtle sparkle crackles
    for (let i = 0; i < 3; i++) {
      const delay = 0.08 + Math.random() * 0.35
      const crackle = ctx.createBufferSource()
      crackle.buffer = this.noiseBuffer
      const hp = ctx.createBiquadFilter()
      hp.type = 'highpass'
      hp.frequency.value = 3400 + Math.random() * 2000
      const cg = ctx.createGain()
      cg.gain.setValueAtTime(0.001, now + delay)
      cg.gain.linearRampToValueAtTime(0.07 * intensity, now + delay + 0.01)
      cg.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.08)
      crackle.connect(hp)
      hp.connect(cg)
      cg.connect(this.sfxGain)
      crackle.start(now + delay)
      crackle.stop(now + delay + 0.09)
    }
  }

  playRevealChime() {
    if (!this.isEnabled) return
    const ctx = this.ensureContext()
    if (!ctx) return

    const now = ctx.currentTime
    // Warm majestic major-9th arpeggiated chime
    const notes = [261.63, 329.63, 392.0, 493.88, 587.33, 783.99]
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.085
      const osc = ctx.createOscillator()
      osc.type = idx % 2 === 0 ? 'triangle' : 'sine'
      osc.frequency.setValueAtTime(freq, start)

      const gain = ctx.createGain()
      gain.gain.setValueAtTime(0.001, start)
      gain.gain.linearRampToValueAtTime(0.11, start + 0.03)
      gain.gain.exponentialRampToValueAtTime(0.001, start + 1.8)

      osc.connect(gain)
      gain.connect(this.sfxGain)
      osc.start(start)
      osc.stop(start + 1.85)
    })
  }

  startBackgroundMusic() {
    if (this.isMusicPlaying) return
    const ctx = this.ensureContext()
    if (!ctx) return
    this.isMusicPlaying = true

    // Warm classy lounge progression (Cmaj9 -> Am9 -> Fmaj9 -> G13sus)
    const chords = [
      [130.81, 196.0, 246.94, 293.66, 329.63],
      [110.0, 164.81, 196.0, 246.94, 261.63],
      [87.31, 174.61, 220.0, 261.63, 329.63],
      [98.0, 196.0, 246.94, 293.66, 349.23],
    ]

    const triggerChord = () => {
      if (!this.isMusicPlaying || !this.ctx) return
      const now = this.ctx.currentTime
      const chord = chords[this.chordIndex % chords.length]
      this.chordIndex++

      chord.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator()
        osc.type = idx === 0 ? 'sine' : 'triangle'
        osc.frequency.setValueAtTime(freq, now)

        const filter = this.ctx.createBiquadFilter()
        filter.type = 'lowpass'
        filter.frequency.setValueAtTime(idx === 0 ? 280 : 680, now)

        const gain = this.ctx.createGain()
        const peak = idx === 0 ? 0.16 : 0.055
        gain.gain.setValueAtTime(0.001, now)
        gain.gain.linearRampToValueAtTime(peak, now + 0.9)
        gain.gain.exponentialRampToValueAtTime(0.001, now + 4.3)

        osc.connect(filter)
        filter.connect(gain)
        gain.connect(this.musicGain)
        osc.start(now)
        osc.stop(now + 4.4)
      })

      // Delicate bell shimmer note
      const shimmerFreq = chord[2 + (this.chordIndex % 3)] * 2
      const bell = this.ctx.createOscillator()
      bell.type = 'sine'
      bell.frequency.setValueAtTime(shimmerFreq, now + 1.1)
      const bg = this.ctx.createGain()
      bg.gain.setValueAtTime(0.001, now + 1.1)
      bg.gain.linearRampToValueAtTime(0.032, now + 1.14)
      bg.gain.exponentialRampToValueAtTime(0.001, now + 3.2)
      bell.connect(bg)
      bg.connect(this.musicGain)
      bell.start(now + 1.1)
      bell.stop(now + 3.25)
    }

    triggerChord()
    this.musicTimer = window.setInterval(triggerChord, 4000)
  }

  stopBackgroundMusic() {
    this.isMusicPlaying = false
    if (this.musicTimer) {
      window.clearInterval(this.musicTimer)
      this.musicTimer = null
    }
  }

  dispose() {
    this.stopBackgroundMusic()
    if (this.ctx) {
      this.ctx.close().catch(() => {})
      this.ctx = null
    }
  }
}

export const soundEngine = new CelebrationSoundEngine()
