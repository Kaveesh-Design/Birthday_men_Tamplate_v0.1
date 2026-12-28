import React, { Component, useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles, Volume2, VolumeX, ArrowRight } from 'lucide-react'
import CelebrationScene from './scene/CelebrationScene'
import WebGLFallback from './scene/WebGLFallback'
import { isWebGLAvailable } from './scene/balloonGeometry'
import { soundEngine } from './soundEngine'
import birthdayBg from '../../assets/birthday-bg.jpg'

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
  const [stage, setStage] = useState('intro') // 'intro' -> 'celebrating' -> 'reveal'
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

  const userExplicitlyMutedRef = useRef(false)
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

  const pushBurst = useCallback((position, color, count = 90) => {
    const id = burstIdRef.current++
    setBursts((prev) => [...prev.slice(-4), { id, position, color, count }])
  }, [])

  const activateAudioOnGesture = useCallback(() => {
    if (userExplicitlyMutedRef.current) return
    if (!soundEnabled) onToggleSound(true)
    soundEngine.setEnabled(true)
    soundEngine.ensureContext()
    soundEngine.startBackgroundMusic()
  }, [soundEnabled, onToggleSound])

  const triggerCelebration = useCallback(
    (originPos = [0, 0.8, 0], accentColor = '#1D4ED8') => {
      activateAudioOnGesture()
      if (!userExplicitlyMutedRef.current) {
        soundEngine.playBalloonPop(1.0)
        soundEngine.playWhooshLaunch()
      }
      pushBurst(originPos, accentColor, 115)

      if (stage === 'intro') {
        setStage('celebrating')
        const delay = reducedMotion ? 1100 : 3400
        revealTimerRef.current = window.setTimeout(() => {
          setStage('reveal')
          if (!userExplicitlyMutedRef.current) soundEngine.playRevealChime()
        }, delay)
      }
    },
    [stage, activateAudioOnGesture, pushBurst, reducedMotion]
  )

  const handleBalloonClick = useCallback(
    (pos, color) => {
      activateAudioOnGesture()
      if (!userExplicitlyMutedRef.current) {
        soundEngine.playBalloonPop(0.9 + Math.random() * 0.3)
      }
      if (stage === 'intro') {
        triggerCelebration(pos, color)
      } else {
        pushBurst(pos, color, 75)
      }
    },
    [stage, activateAudioOnGesture, triggerCelebration, pushBurst]
  )

  const handleLaunchSound = useCallback(() => {
    if (soundEnabled && !userExplicitlyMutedRef.current) soundEngine.playWhooshLaunch()
  }, [soundEnabled])

  const handleExplodeSound = useCallback(
    (intensity) => {
      if (soundEnabled && !userExplicitlyMutedRef.current) soundEngine.playFireworkExplosion(intensity)
    },
    [soundEnabled]
  )

  const handleSoundButton = () => {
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
    <section className="mn-celebration-root" aria-label="Birthday Celebration Surprise">
      {/* Bright Generated Gala Backdrop */}
      <img src={birthdayBg} alt="" className="mn-celebration-bg-img" aria-hidden="true" />

      {/* Mobile-safe 3D Balloons, Halos, Fireworks & Confetti */}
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

      {/* Minimal Top Bar */}
      <header className="mn-intro-topbar">
        <div className="mn-brand-pill">
          <span className="mn-brand-dot" />
          <span>{eventData.milestone}</span>
        </div>

        <button
          type="button"
          className={`mn-sound-btn ${soundEnabled ? 'is-on' : ''}`}
          onClick={handleSoundButton}
          aria-label={soundEnabled ? 'Mute Happy Birthday song' : 'Play Happy Birthday song'}
        >
          {soundEnabled ? <Volume2 size={17} /> : <VolumeX size={17} />}
          <span>{soundEnabled ? 'Sound On' : 'Sound Off'}</span>
        </button>
      </header>

      {/* Open Lower Overlay — leaves the 3D balloon animation completely unobstructed */}
      <div className="mn-intro-overlay">
        <AnimatePresence mode="wait">
          {stage === 'intro' && (
            <motion.div
              key="intro-bottom"
              className="mn-bottom-action-dock"
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 26 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className="mn-script-kicker">You&apos;re Cordially Invited</span>
              <h1 className="mn-clean-hero-title">
                {eventData.shortName}&apos;s <span className="mn-sapphire-gold-text">{eventData.milestone}</span>
              </h1>

              <motion.button
                type="button"
                className="mn-cta-primary"
                onClick={() => triggerCelebration([0, 0.8, 0], '#1D4ED8')}
                whileHover={{ scale: 1.045, y: -2 }}
                whileTap={{ scale: 0.97 }}
              >
                <span className="mn-cta-shimmer" aria-hidden="true" />
                <Sparkles size={18} />
                <span>LET&apos;S CELEBRATE!</span>
              </motion.button>

              <p className="mn-clean-tap-hint">Tap the balloons to start the celebration &amp; music</p>
            </motion.div>
          )}

          {stage === 'celebrating' && (
            <motion.div
              key="celebrating-hud"
              className="mn-celebrating-hud"
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.45 }}
            >
              <span className="mn-celebrating-tag">Happy Birthday!</span>
            </motion.div>
          )}

          {stage === 'reveal' && (
            <motion.div
              key="reveal-open"
              className="mn-reveal-open"
              initial={{ opacity: 0, y: 28, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -18 }}
              transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            >
              <span className="mn-script-kicker">Let&apos;s Celebrate Together</span>
              <h1 className="mn-reveal-title">
                HAPPY <span className="mn-sapphire-gold-text">BIRTHDAY!</span>
              </h1>

              <motion.div
                className="mn-reveal-below"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25, duration: 0.65 }}
              >
                <p className="mn-reveal-invite-line">
                  Join {eventData.celebrantName} for an unforgettable night
                </p>

                <motion.button
                  type="button"
                  className="mn-cta-primary"
                  onClick={onOpenInvitation}
                  whileHover={{ scale: 1.045, y: -2 }}
                  whileTap={{ scale: 0.97 }}
                >
                  <span className="mn-cta-shimmer" aria-hidden="true" />
                  <span>OPEN INVITATION</span>
                  <ArrowRight size={18} />
                </motion.button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  )
}
