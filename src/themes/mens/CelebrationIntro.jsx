import React, { Component, useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles, Volume2, VolumeX } from 'lucide-react'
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
      return null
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
  // Streamlined 2-step flow: 'intro' -> 'celebrating' -> auto-open invitation!
  const [stage, setStage] = useState('intro')
  const [bursts, setBursts] = useState([])
  const [webglOk, setWebglOk] = useState(() => isWebGLAvailable())
  const [webglReady, setWebglReady] = useState(false)
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  )
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  )

  const userExplicitlyMutedRef = useRef(false)
  const transitionTimerRef = useRef(null)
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
      if (transitionTimerRef.current) window.clearTimeout(transitionTimerRef.current)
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
        const delay = reducedMotion ? 900 : 2800
        transitionTimerRef.current = window.setTimeout(() => {
          if (!userExplicitlyMutedRef.current) soundEngine.playRevealChime()
          onOpenInvitation()
        }, delay)
      }
    },
    [stage, activateAudioOnGesture, pushBurst, reducedMotion, onOpenInvitation]
  )

  const handleBalloonClick = useCallback(
    (pos, color) => {
      triggerCelebration(pos, color)
    },
    [triggerCelebration]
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
    <section
      className="mn-celebration-root"
      aria-label="Birthday Celebration Front Page"
      onClick={() => {
        if (stage === 'intro') triggerCelebration([0, 0.8, 0], '#C9A227')
      }}
    >
      {/* Bright Generated Gala Background */}
      <img src={birthdayBg} alt="" className="mn-celebration-bg-img" aria-hidden="true" />

      {/* Always-visible glossy CSS balloons until WebGL confirms its first frame (instant mobile display!) */}
      <WebGLFallback stage={stage} hidden={webglOk && webglReady} />

      {/* Real-time 3D Balloons, Halos, Fireworks & Confetti */}
      {webglOk && (
        <CanvasErrorBoundary onError={() => setWebglOk(false)}>
          <CelebrationScene
            stage={stage}
            bursts={bursts}
            onBalloonClick={handleBalloonClick}
            isMobile={isMobile}
            reducedMotion={reducedMotion}
            onLaunchSound={handleLaunchSound}
            onExplodeSound={handleExplodeSound}
            onContextLost={() => {
              setWebglOk(false)
              setWebglReady(false)
            }}
            onFirstFrame={() => setWebglReady(true)}
          />
        </CanvasErrorBoundary>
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

      {/* Open Lower Overlay — NO second message, NO card blocking the balloons */}
      <div className="mn-intro-overlay">
        <AnimatePresence mode="wait">
          {stage === 'intro' && (
            <motion.div
              key="intro-bottom"
              className="mn-bottom-action-dock"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 24 }}
              transition={{ duration: 0.6 }}
            >
              <span className="mn-script-kicker">You&apos;re Cordially Invited</span>
              <h1 className="mn-clean-hero-title">
                {eventData.shortName}&apos;s <span className="mn-sapphire-gold-text">{eventData.milestone}</span>
              </h1>

              <motion.button
                type="button"
                className="mn-cta-primary"
                onClick={(e) => {
                  e.stopPropagation()
                  triggerCelebration([0, 0.8, 0], '#1D4ED8')
                }}
                whileHover={{ scale: 1.045, y: -2 }}
                whileTap={{ scale: 0.97 }}
              >
                <span className="mn-cta-shimmer" aria-hidden="true" />
                <Sparkles size={18} />
                <span>LET&apos;S CELEBRATE!</span>
              </motion.button>

              <p className="mn-clean-tap-hint">Tap the balloons to launch &amp; open the invitation</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  )
}
