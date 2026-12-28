import React, { Component, useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles, Volume2, VolumeX, ArrowRight } from 'lucide-react'
import CelebrationScene from './scene/CelebrationScene'
import WebGLFallback from './scene/WebGLFallback'
import { isWebGLAvailable } from './scene/balloonGeometry'
import { soundEngine } from './soundEngine'

class CanvasErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch() {
    if (this.props.onError) this.props.onError()
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback
    }
    return this.props.children
  }
}

export default function CelebrationIntro({
  eventData,
  soundEnabled,
  onToggleSound,
  onOpenInvitation,
}) {
  // 'intro' -> 'celebrating' -> 'reveal'
  const [stage, setStage] = useState('intro')
  const [bursts, setBursts] = useState([])
  const [webglOk, setWebglOk] = useState(() => isWebGLAvailable())
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  )
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  )

  const revealTimerRef = useRef(null)
  const burstIdRef = useRef(1)

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768)
    window.addEventListener('resize', onResize, { passive: true })

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onMqChange = (e) => setReducedMotion(e.matches)
    mq.addEventListener?.('change', onMqChange)

    return () => {
      window.removeEventListener('resize', onResize)
      mq.removeEventListener?.('change', onMqChange)
      if (revealTimerRef.current) window.clearTimeout(revealTimerRef.current)
      document.body.style.cursor = 'auto'
    }
  }, [])

  const pushBurst = useCallback((position, color, count = 80) => {
    const id = burstIdRef.current++
    setBursts((prev) => [...prev.slice(-4), { id, position, color, count }])
  }, [])

  const triggerCelebration = useCallback(
    (originPos = [0, 0, 0], accentColor = '#D4AF37') => {
      // Ensure sound context respects user interaction if already enabled
      if (soundEnabled) {
        soundEngine.ensureContext()
        soundEngine.playBalloonPop(1.0)
        soundEngine.playWhooshLaunch()
        soundEngine.startBackgroundMusic()
      }

      pushBurst(originPos, accentColor, 110)

      if (stage === 'intro') {
        setStage('celebrating')
        const delay = reducedMotion ? 1100 : 3400
        revealTimerRef.current = window.setTimeout(() => {
          setStage('reveal')
          if (soundEnabled) {
            soundEngine.playRevealChime()
          }
        }, delay)
      }
    },
    [stage, soundEnabled, pushBurst, reducedMotion]
  )

  const handleBalloonClick = useCallback(
    (pos, color) => {
      if (soundEnabled) {
        soundEngine.playBalloonPop(0.9 + Math.random() * 0.35)
      }
      if (stage === 'intro') {
        triggerCelebration(pos, color)
      } else {
        pushBurst(pos, color, 70)
      }
    },
    [stage, soundEnabled, triggerCelebration, pushBurst]
  )

  const handleLaunchSound = useCallback(() => {
    if (soundEnabled) {
      soundEngine.playWhooshLaunch()
    }
  }, [soundEnabled])

  const handleExplodeSound = useCallback(
    (intensity) => {
      if (soundEnabled) {
        soundEngine.playFireworkExplosion(intensity)
      }
    },
    [soundEnabled]
  )

  const handleSoundButton = () => {
    const next = !soundEnabled
    onToggleSound(next)
    if (next && (stage === 'celebrating' || stage === 'reveal')) {
      soundEngine.startBackgroundMusic()
    }
  }

  return (
    <section className="mn-celebration-root" aria-label="Birthday Celebration Surprise">
      {/* Subtle atmospheric vignette behind 3D canvas */}
      <div className="mn-scene-vignette" aria-hidden="true" />

      {/* Real-time 3D Balloons, Fireworks & Confetti Canvas */}
      {webglOk ? (
        <CanvasErrorBoundary
          onError={() => setWebglOk(false)}
          fallback={<WebGLFallback stage={stage} />}
        >
          <CelebrationScene
            stage={stage}
            bursts={bursts}
            onBalloonClick={handleBalloonClick}
            isMobile={isMobile}
            reducedMotion={reducedMotion}
            onLaunchSound={handleLaunchSound}
            onExplodeSound={handleExplodeSound}
            onContextLost={() => setWebglOk(false)}
          />
        </CanvasErrorBoundary>
      ) : (
        <WebGLFallback stage={stage} />
      )}

      {/* Top corner controls: Brand tag + Sound ON/OFF */}
      <header className="mn-intro-topbar">
        <div className="mn-brand-pill">
          <span className="mn-brand-dot" />
          <span>{eventData.milestone}</span>
        </div>

        <button
          type="button"
          className={`mn-sound-btn ${soundEnabled ? 'is-on' : ''}`}
          onClick={handleSoundButton}
          aria-label={soundEnabled ? 'Turn celebration sound off' : 'Turn celebration sound on'}
        >
          {soundEnabled ? <Volume2 size={17} /> : <VolumeX size={17} />}
          <span>{soundEnabled ? 'Sound On' : 'Sound Off'}</span>
        </button>
      </header>

      {/* Overlay UI States */}
      <div className="mn-intro-overlay">
        <AnimatePresence mode="wait">
          {stage === 'intro' && (
            <motion.div
              key="intro-stage"
              className="mn-stage-card"
              initial={{ opacity: 0, y: 24, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -32, scale: 0.95, filter: 'blur(6px)' }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            >
              <motion.div
                className="mn-eyebrow-badge"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15, duration: 0.6 }}
              >
                <Sparkles size={14} />
                <span>Exclusive Birthday Celebration</span>
              </motion.div>

              <h1 className="mn-intro-title">
                HEY! IT&apos;S YOUR
                <br />
                <span className="mn-gold-gradient">SPECIAL DAY!</span>
              </h1>

              <p className="mn-intro-subtitle">
                Ready for a birthday surprise?
              </p>

              <p className="mn-intro-hint">
                Click the balloons to start the celebration!
              </p>

              <motion.button
                type="button"
                className="mn-cta-primary"
                onClick={() => triggerCelebration([0, 0, 0], '#D4AF37')}
                whileHover={{ scale: 1.045, y: -2 }}
                whileTap={{ scale: 0.97 }}
              >
                <span className="mn-cta-shimmer" aria-hidden="true" />
                <Sparkles size={18} />
                <span>LET&apos;S CELEBRATE!</span>
              </motion.button>
            </motion.div>
          )}

          {stage === 'celebrating' && (
            <motion.div
              key="celebrating-stage"
              className="mn-celebrating-hud"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.06 }}
              transition={{ duration: 0.55 }}
            >
              <span className="mn-celebrating-tag">Let the night ignite</span>
            </motion.div>
          )}

          {stage === 'reveal' && (
            <motion.div
              key="reveal-stage"
              className="mn-reveal-card"
              initial={{ opacity: 0, y: 36, scale: 0.93 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -28, scale: 0.96 }}
              transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
            >
              <motion.p
                className="mn-reveal-kicker"
                initial={{ opacity: 0, letterSpacing: '0.18em' }}
                animate={{ opacity: 1, letterSpacing: '0.32em' }}
                transition={{ delay: 0.2, duration: 0.8 }}
              >
                {eventData.celebrantName}
              </motion.p>

              <h1 className="mn-reveal-title">
                HAPPY
                <br />
                <span className="mn-gold-gradient-glow">BIRTHDAY!</span>
              </h1>

              <motion.p
                className="mn-reveal-lead"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35, duration: 0.7 }}
              >
                Today is all about YOU!
              </motion.p>

              <motion.p
                className="mn-reveal-sub"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5, duration: 0.7 }}
              >
                Let&apos;s make this day unforgettable.
              </motion.p>

              <motion.button
                type="button"
                className="mn-cta-primary mn-cta-open"
                onClick={onOpenInvitation}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.65, duration: 0.65 }}
                whileHover={{ scale: 1.045, y: -2 }}
                whileTap={{ scale: 0.97 }}
              >
                <span className="mn-cta-shimmer" aria-hidden="true" />
                <span>OPEN YOUR INVITATION</span>
                <ArrowRight size={18} />
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  )
}
