/**
 * Web Audio API Celebration Sound Engine with a synthesized
 * "Happy Birthday to You" melody (warm electric piano + soft accompaniment pad),
 * balloon pops, firework launches/explosions, and reveal chime.
 * Zero external audio file dependencies; respects browser autoplay restrictions.
 */

const NOTE_FREQ = {
  C3: 130.81,
  D3: 146.83,
  E3: 164.81,
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
  B3: 246.94,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
}

// Complete "Happy Birthday to You" melody in C major (note, beats, optional chord bass)
const HAPPY_BIRTHDAY_SEQUENCE = [
  // "Hap-py birth-day to you"
  { note: 'G4', beats: 0.72, bass: null },
  { note: 'G4', beats: 0.28, bass: null },
  { note: 'A4', beats: 1.0, chord: ['C3', 'E3', 'G3'] },
  { note: 'G4', beats: 1.0, chord: null },
  { note: 'C5', beats: 1.0, chord: ['C3', 'E3', 'G3'] },
  { note: 'B4', beats: 2.0, chord: ['G3', 'B3', 'D4'] },

  // "Hap-py birth-day to you"
  { note: 'G4', beats: 0.72, chord: null },
  { note: 'G4', beats: 0.28, chord: null },
  { note: 'A4', beats: 1.0, chord: ['G3', 'B3', 'D4'] },
  { note: 'G4', beats: 1.0, chord: null },
  { note: 'D5', beats: 1.0, chord: ['G3', 'B3', 'D4'] },
  { note: 'C5', beats: 2.0, chord: ['C3', 'E3', 'G3'] },

  // "Hap-py birth-day dear friend"
  { note: 'G4', beats: 0.72, chord: null },
  { note: 'G4', beats: 0.28, chord: null },
  { note: 'G5', beats: 1.0, chord: ['C3', 'E3', 'G3'] },
  { note: 'E5', beats: 1.0, chord: null },
  { note: 'C5', beats: 1.0, chord: ['F3', 'A3', 'C4'] },
  { note: 'B4', beats: 1.0, chord: null },
  { note: 'A4', beats: 1.75, chord: ['F3', 'A3', 'C4'] },

  // "Hap-py birth-day to you"
  { note: 'F5', beats: 0.72, chord: null },
  { note: 'F5', beats: 0.28, chord: null },
  { note: 'E5', beats: 1.0, chord: ['C3', 'E3', 'G3'] },
  { note: 'C5', beats: 1.0, chord: null },
  { note: 'D5', beats: 1.0, chord: ['G3', 'B3', 'D4'] },
  { note: 'C5', beats: 2.8, chord: ['C3', 'E3', 'G3', 'C4'] },
]

class CelebrationSoundEngine {
  constructor() {
    this.ctx = null
    this.masterGain = null
    this.musicGain = null
    this.sfxGain = null
    this.isEnabled = false
    this.isMusicPlaying = false
    this.loopTimer = null
    this.noteTimers = []
    this.noiseBuffer = null
    this.userVolume = 0.75
  }

  ensureContext() {
    if (typeof window === 'undefined') return null
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext
      if (!AudioCtx) return null
      this.ctx = new AudioCtx()
      this.masterGain = this.ctx.createGain()
      this.masterGain.gain.value = 0.85
      this.masterGain.connect(this.ctx.destination)

      this.musicGain = this.ctx.createGain()
      this.musicGain.gain.value = this.userVolume * 0.55
      this.musicGain.connect(this.masterGain)

      this.sfxGain = this.ctx.createGain()
      this.sfxGain.gain.value = 0.82
      this.sfxGain.connect(this.masterGain)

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
      const ctx = this.ensureContext()
      if (this.masterGain && ctx) {
        this.masterGain.gain.cancelScheduledValues(ctx.currentTime)
        this.masterGain.gain.setTargetAtTime(0.85, ctx.currentTime, 0.06)
      }
    } else if (this.masterGain && this.ctx) {
      this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime)
      this.masterGain.gain.setTargetAtTime(0.0, this.ctx.currentTime, 0.05)
      this.stopBackgroundMusic()
    }
  }

  setMusicVolume(volume) {
    this.userVolume = Math.max(0, Math.min(1, volume))
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(this.userVolume * 0.55, this.ctx.currentTime, 0.06)
    }
  }

  playPianoTone(freq, startTime, durationSec, peakGain = 0.22) {
    const ctx = this.ctx
    if (!ctx || !this.musicGain) return

    // Warm electric piano blend (fundamental sine + soft 2nd harmonic triangle)
    const osc1 = ctx.createOscillator()
    osc1.type = 'triangle'
    osc1.frequency.setValueAtTime(freq, startTime)

    const osc2 = ctx.createOscillator()
    osc2.type = 'sine'
    osc2.frequency.setValueAtTime(freq * 2, startTime)

    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(2200, startTime)
    filter.frequency.exponentialRampToValueAtTime(750, startTime + durationSec)

    const env = ctx.createGain()
    env.gain.setValueAtTime(0.001, startTime)
    env.gain.linearRampToValueAtTime(peakGain, startTime + 0.025)
    env.gain.exponentialRampToValueAtTime(peakGain * 0.45, startTime + durationSec * 0.4)
    env.gain.exponentialRampToValueAtTime(0.001, startTime + durationSec + 0.16)

    const harmonicGain = ctx.createGain()
    harmonicGain.gain.value = 0.26

    osc1.connect(filter)
    osc2.connect(harmonicGain)
    harmonicGain.connect(filter)
    filter.connect(env)
    env.connect(this.musicGain)

    osc1.start(startTime)
    osc2.start(startTime)
    osc1.stop(startTime + durationSec + 0.2)
    osc2.stop(startTime + durationSec + 0.2)
  }

  playPadChord(notes, startTime, durationSec) {
    const ctx = this.ctx
    if (!ctx || !this.musicGain) return

    notes.forEach((n) => {
      const freq = NOTE_FREQ[n]
      if (!freq) return
      const osc = ctx.createOscillator()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, startTime)

      const gain = ctx.createGain()
      gain.gain.setValueAtTime(0.001, startTime)
      gain.gain.linearRampToValueAtTime(0.065, startTime + 0.18)
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + durationSec + 0.35)

      osc.connect(gain)
      gain.connect(this.musicGain)
      osc.start(startTime)
      osc.stop(startTime + durationSec + 0.4)
    })
  }

  playHappyBirthdayOnce() {
    const ctx = this.ensureContext()
    if (!ctx || !this.isMusicPlaying) return

    const beatSec = 0.46 // Warm cheerful ~130 BPM 3/4 waltz feel
    let offset = 0.08
    const startBase = ctx.currentTime

    HAPPY_BIRTHDAY_SEQUENCE.forEach((step) => {
      const dur = step.beats * beatSec
      const freq = NOTE_FREQ[step.note]
      if (freq) {
        this.playPianoTone(freq, startBase + offset, dur, 0.25)
      }
      if (step.chord) {
        this.playPadChord(step.chord, startBase + offset, dur * 2.1)
      }
      offset += dur
    })

    // Loop smoothly after a brief breath
    const totalMs = Math.ceil((offset + 1.25) * 1000)
    this.loopTimer = window.setTimeout(() => {
      if (this.isMusicPlaying && this.isEnabled) {
        this.playHappyBirthdayOnce()
      }
    }, totalMs)
  }

  startBackgroundMusic() {
    if (this.isMusicPlaying) return
    const ctx = this.ensureContext()
    if (!ctx) return
    this.isMusicPlaying = true
    this.playHappyBirthdayOnce()
  }

  stopBackgroundMusic() {
    this.isMusicPlaying = false
    if (this.loopTimer) {
      window.clearTimeout(this.loopTimer)
      this.loopTimer = null
    }
    this.noteTimers.forEach((id) => window.clearTimeout(id))
    this.noteTimers = []
  }

  playBalloonPop(pitchScale = 1) {
    if (!this.isEnabled) return
    const ctx = this.ensureContext()
    if (!ctx || !this.noiseBuffer) return

    const now = ctx.currentTime
    const noise = ctx.createBufferSource()
    noise.buffer = this.noiseBuffer
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(1200 * pitchScale, now)
    filter.frequency.exponentialRampToValueAtTime(240 * pitchScale, now + 0.09)
    filter.Q.value = 1.4

    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.32, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1)

    noise.connect(filter)
    filter.connect(gain)
    gain.connect(this.sfxGain)
    noise.start(now)
    noise.stop(now + 0.12)

    const osc = ctx.createOscillator()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(220 * pitchScale, now)
    osc.frequency.exponentialRampToValueAtTime(60, now + 0.08)
    const oscGain = ctx.createGain()
    oscGain.gain.setValueAtTime(0.24, now)
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09)
    osc.connect(oscGain)
    oscGain.connect(this.sfxGain)
    osc.start(now)
    osc.stop(now + 0.1)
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
    filter.frequency.setValueAtTime(280, now)
    filter.frequency.exponentialRampToValueAtTime(1600, now + 0.4)
    filter.Q.value = 2.2

    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.001, now)
    gain.gain.linearRampToValueAtTime(0.11, now + 0.1)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48)

    noise.connect(filter)
    filter.connect(gain)
    gain.connect(this.sfxGain)
    noise.start(now)
    noise.stop(now + 0.5)
  }

  playFireworkExplosion(intensity = 1) {
    if (!this.isEnabled) return
    const ctx = this.ensureContext()
    if (!ctx || !this.noiseBuffer) return

    const now = ctx.currentTime
    const noise = ctx.createBufferSource()
    noise.buffer = this.noiseBuffer

    const lowpass = ctx.createBiquadFilter()
    lowpass.type = 'lowpass'
    lowpass.frequency.setValueAtTime(920 * intensity, now)
    lowpass.frequency.exponentialRampToValueAtTime(110, now + 0.78)

    const boomGain = ctx.createGain()
    boomGain.gain.setValueAtTime(0.001, now)
    boomGain.gain.linearRampToValueAtTime(0.2 * intensity, now + 0.016)
    boomGain.gain.exponentialRampToValueAtTime(0.001, now + 0.85)

    noise.connect(lowpass)
    lowpass.connect(boomGain)
    boomGain.connect(this.sfxGain)
    noise.start(now)
    noise.stop(now + 0.9)
  }

  playRevealChime() {
    if (!this.isEnabled) return
    const ctx = this.ensureContext()
    if (!ctx) return

    const now = ctx.currentTime
    const notes = [523.25, 659.25, 783.99, 1046.5]
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.08
      const osc = ctx.createOscillator()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, start)

      const gain = ctx.createGain()
      gain.gain.setValueAtTime(0.001, start)
      gain.gain.linearRampToValueAtTime(0.09, start + 0.025)
      gain.gain.exponentialRampToValueAtTime(0.001, start + 1.2)

      osc.connect(gain)
      gain.connect(this.sfxGain)
      osc.start(start)
      osc.stop(start + 1.25)
    })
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
