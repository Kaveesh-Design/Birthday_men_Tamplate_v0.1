import React, { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Volume2, VolumeX, Sparkles } from 'lucide-react'
import { soundEngine } from './soundEngine'
import floralBg from '../../assets/silver-white-floral-bg.jpg'

/**
 * Lightweight 60fps HTML5 Canvas for floating metallic gold & silver glitter dust.
 * Bursts outward when the luxury invitation book is tapped open.
 */
function GlitterCanvas({ burstSignal }) {
  const canvasRef = useRef(null)
  const particlesRef = useRef([])
  const burstHandledRef = useRef(0)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    let rafId = 0

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(window.innerWidth * dpr)
      canvas.height = Math.floor(window.innerHeight * dpr)
      canvas.style.width = `${window.innerWidth}px`
      canvas.style.height = `${window.innerHeight}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize, { passive: true })

    // Ambient slow drifting gold & silver dust motes
    const w = window.innerWidth
    const h = window.innerHeight
    const palette = ['#D4AF37', '#F0D77D', '#BFC5CE', '#FFFFFF']
    particlesRef.current = Array.from({ length: 75 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 0.9 + Math.random() * 2.1,
      vx: (Math.random() - 0.5) * 0.28,
      vy: -0.15 - Math.random() * 0.35,
      color: palette[Math.floor(Math.random() * palette.length)],
      alpha: 0.25 + Math.random() * 0.55,
      twinkle: Math.random() * Math.PI * 2,
      isBurst: false,
      life: 0,
      maxLife: 1,
    }))

    let lastTime = performance.now()
    const render = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05)
      lastTime = now
      const width = window.innerWidth
      const height = window.innerHeight
      ctx.clearRect(0, 0, width, height)

      const list = particlesRef.current
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i]
        p.x += p.vx * (p.isBurst ? dt * 60 : 1)
        p.y += p.vy * (p.isBurst ? dt * 60 : 1)
        p.twinkle += dt * 3.5

        if (p.isBurst) {
          p.vy += 0.06 * dt * 60
          p.vx *= 0.98
          p.vy *= 0.98
          p.life += dt
          if (p.life >= p.maxLife) {
            list.splice(i, 1)
            continue
          }
          const fade = 1 - p.life / p.maxLife
          ctx.globalAlpha = fade * (0.65 + Math.sin(p.twinkle) * 0.35)
        } else {
          if (p.y < -10) {
            p.y = height + 10
            p.x = Math.random() * width
          }
          if (p.x < -10) p.x = width + 10
          if (p.x > width + 10) p.x = -10
          ctx.globalAlpha = p.alpha * (0.55 + Math.sin(p.twinkle) * 0.45)
        }

        ctx.fillStyle = p.color
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1
      rafId = window.requestAnimationFrame(render)
    }

    rafId = window.requestAnimationFrame(render)
    return () => {
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
    }
  }, [])

  useEffect(() => {
    if (!burstSignal || burstSignal === burstHandledRef.current) return
    burstHandledRef.current = burstSignal
    const cx = window.innerWidth / 2
    const cy = window.innerHeight / 2
    const palette = ['#D4AF37', '#F0D77D', '#BFC5CE', '#FFFFFF', '#E5C65C']

    for (let i = 0; i < 120; i++) {
      const angle = Math.random() * Math.PI * 2
      const speed = 1.4 + Math.random() * 6.2
      particlesRef.current.push({
        x: cx + (Math.random() - 0.5) * 40,
        y: cy + (Math.random() - 0.5) * 40,
        r: 1.2 + Math.random() * 2.8,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.8,
        color: palette[i % palette.length],
        alpha: 1,
        twinkle: Math.random() * Math.PI * 2,
        isBurst: true,
        life: 0,
        maxLife: 1.2 + Math.random() * 1.1,
      })
    }
  }, [burstSignal])

  return <canvas ref={canvasRef} className="lx-glitter-canvas" aria-hidden="true" />
}

export default function BookIntro({
  eventData,
  soundEnabled,
  onToggleSound,
  onOpenInvitation,
}) {
  // 'closed' -> 'opening' -> auto-transition into the invitation page
  const [phase, setPhase] = useState('closed')
  const [burstSignal, setBurstSignal] = useState(0)
  const userExplicitlyMutedRef = useRef(false)
  const timerRef = useRef(null)

  const ageDigits = String(eventData.age || 30).split('')
  const firstDigit = ageDigits[0] || '3'
  const restDigits = ageDigits.slice(1).join('') || '0'

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current)
    }
  }, [])

  const handleOpenBook = useCallback(() => {
    if (phase !== 'closed') return
    setPhase('opening')
    setBurstSignal((n) => n + 1)

    if (!userExplicitlyMutedRef.current) {
      if (!soundEnabled) onToggleSound(true)
      soundEngine.setEnabled(true)
      soundEngine.ensureContext()
      soundEngine.playRevealChime()
      soundEngine.startBackgroundMusic()
    }

    // Wait for the dramatic 3D book swing + metallic age reveal animation, then enter invitation
    timerRef.current = window.setTimeout(() => {
      onOpenInvitation()
    }, 2550)
  }, [phase, soundEnabled, onToggleSound, onOpenInvitation])

  const handleSoundButton = (e) => {
    e.stopPropagation()
    const next = !soundEnabled
    userExplicitlyMutedRef.current = !next
    onToggleSound(next)
    if (next) {
      soundEngine.setEnabled(true)
      soundEngine.ensureContext()
      soundEngine.startBackgroundMusic()
    }
  }

  return (
    <section className="lx-book-stage" aria-label="Luxury Birthday Invitation Book">
      {/* Silver & White Floral Silk Flat-lay Background */}
      <img src={floralBg} alt="" className="lx-floral-bg-img" aria-hidden="true" />
      <div className="lx-stage-soft-veil" aria-hidden="true" />
      <GlitterCanvas burstSignal={burstSignal} />

      {/* Minimal Top Bar: Milestone + Sound Toggle */}
      <header className="lx-topbar">
        <span className="lx-topbar-tag">{eventData.milestone}</span>
        <button
          type="button"
          className={`lx-sound-pill ${soundEnabled ? 'is-on' : ''}`}
          onClick={handleSoundButton}
          aria-label={soundEnabled ? 'Mute music' : 'Play Happy Birthday song'}
        >
          {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          <span>{soundEnabled ? 'Sound On' : 'Sound Off'}</span>
        </button>
      </header>

      {/* Interactive 3D Luxury Hardcover Book */}
      <div className="lx-book-perspective">
        <motion.button
          type="button"
          className={`lx-book ${phase === 'opening' ? 'is-open' : ''}`}
          onClick={handleOpenBook}
          aria-label={`Open ${eventData.shortName}'s ${eventData.milestone} invitation book`}
          initial={{ opacity: 0, y: 28, rotateX: 8, rotateY: -6 }}
          animate={
            phase === 'opening'
              ? { opacity: 1, y: 0, rotateX: 2, rotateY: 0, scale: 1.04 }
              : { opacity: 1, y: 0, rotateX: 4, rotateY: -5, scale: 1 }
          }
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* Realistic gilt-edge page stack thickness */}
          <div className="lx-book-edge-right" aria-hidden="true" />
          <div className="lx-book-edge-bottom" aria-hidden="true" />
          <div className="lx-book-spine" aria-hidden="true" />

          {/* INNER PAGE (revealed as cover swings open): Animated Age Creation! */}
          <div className="lx-book-inside">
            <div className="lx-inside-frame">
              <AnimatePresence>
                {phase === 'opening' && (
                  <motion.div
                    className="lx-age-reveal-wrap"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.4, delay: 0.32 }}
                  >
                    <motion.span
                      className="lx-inside-kicker"
                      initial={{ opacity: 0, y: -12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.55, delay: 0.4 }}
                    >
                      Celebrating
                    </motion.span>

                    {/* Dramatic Animated Metallic Foil Age Formation */}
                    <div className="lx-animated-age">
                      <motion.span
                        className="lx-age-num-big lx-foil-gold"
                        initial={{ opacity: 0, scale: 0.35, y: 38, rotate: -14 }}
                        animate={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
                        transition={{ duration: 0.85, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
                      >
                        {firstDigit}
                      </motion.span>
                      <motion.span
                        className="lx-age-num-big lx-foil-silver"
                        initial={{ opacity: 0, scale: 0.35, y: -38, rotate: 14 }}
                        animate={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
                        transition={{ duration: 0.85, delay: 0.65, ease: [0.16, 1, 0.3, 1] }}
                      >
                        {restDigits}
                      </motion.span>
                    </div>

                    <motion.div
                      className="lx-inside-name-wrap"
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.6, delay: 1.05 }}
                    >
                      <span className="lx-inside-script">{eventData.shortName}&apos;s</span>
                      <span className="lx-inside-sub">
                        {eventData.age}
                        {eventData.ordinal} BIRTHDAY
                      </span>
                    </motion.div>

                    <motion.div
                      className="lx-inside-sparkle-line"
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: 0.7, delay: 1.2 }}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* FRONT HARDCOVER (swings open in 3D!) — styled after uploaded reference */}
          <div className="lx-book-cover">
            <div className="lx-cover-sheen" aria-hidden="true" />
            <div className="lx-cover-inner">
              {/* Top Right Editorial Header */}
              <div className="lx-cover-header">
                <span className="lx-cover-join">JOIN US TO</span>
                <span className="lx-cover-join">CELEBRATE</span>
                <span className="lx-cover-script">{eventData.shortName}&apos;s</span>
                <span className="lx-cover-milestone">
                  {eventData.age}
                  {eventData.ordinal} BIRTHDAY
                </span>
              </div>

              {/* Giant Staggered Metallic Glitter Foil Numerals (Inspired directly by reference card!) */}
              <div className="lx-cover-staggered-age" aria-hidden="true">
                <span className="lx-cover-digit lx-digit-top lx-foil-silver">{firstDigit}</span>
                <span className="lx-cover-digit lx-digit-bottom lx-foil-gold">{restDigits}</span>
              </div>

              {/* Bottom Left Stacked Date & Venue */}
              <div className="lx-cover-footer">
                <strong>{eventData.displayDateShort}</strong>
                <strong>{eventData.displayTimeShort}</strong>
                <div className="lx-cover-venue">
                  {eventData.venueLines.map((line, i) => (
                    <span key={i}>{line}</span>
                  ))}
                </div>
              </div>
            </div>

            {/* Subtle Back Face of Cover visible during swing */}
            <div className="lx-cover-back" aria-hidden="true">
              <div className="lx-cover-back-crest">
                <span>
                  {eventData.celebrantName
                    .split(' ')
                    .map((w) => w[0])
                    .join('')
                    .slice(0, 2)}
                </span>
              </div>
            </div>
          </div>
        </motion.button>
      </div>

      {/* Refined Luxury Tap Prompt Below Book */}
      <AnimatePresence>
        {phase === 'closed' && (
          <motion.div
            className="lx-tap-group"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.65, delay: 0.3 }}
          >
            <span className="lx-tap-whisper">Your Invitation Awaits</span>
            <button
              type="button"
              className="lx-tap-prompt"
              onClick={handleOpenBook}
            >
              <span className="lx-btn-shimmer" aria-hidden="true" />
              <Sparkles size={15} className="lx-tap-icon" />
              <span>Tap to Open the Book</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
