import React, { useState, useEffect, useMemo } from 'react'
import { motion } from 'framer-motion'
import {
  Calendar,
  Clock,
  MapPin,
  Shirt,
  Music,
  Volume2,
  VolumeX,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
} from 'lucide-react'
import { soundEngine } from './soundEngine'

function getTargetDate(isoString) {
  const parsed = new Date(isoString).getTime()
  const now = Date.now()
  if (!Number.isNaN(parsed) && parsed > now) return parsed
  return now + 45 * 24 * 60 * 60 * 1000
}

function computeCountdown(targetMs) {
  const diff = Math.max(0, targetMs - Date.now())
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  }
}

const pad = (n) => String(n).padStart(2, '0')

export default function MensInvitation({
  eventData,
  soundEnabled,
  onToggleSound,
  onReplayCelebration,
}) {
  const targetMs = useMemo(() => getTargetDate(eventData.eventDateISO), [eventData.eventDateISO])
  const [countdown, setCountdown] = useState(() => computeCountdown(targetMs))
  const [musicPaused, setMusicPaused] = useState(false)
  const musicPlaying = soundEnabled && !musicPaused
  const [musicVolume, setMusicVolume] = useState(0.75)

  useEffect(() => {
    const id = window.setInterval(() => {
      setCountdown(computeCountdown(targetMs))
    }, 1000)
    return () => window.clearInterval(id)
  }, [targetMs])

  const handleToggleMusic = () => {
    if (!soundEnabled) {
      onToggleSound(true)
      soundEngine.setEnabled(true)
      soundEngine.startBackgroundMusic()
      soundEngine.setMusicVolume(musicVolume)
      setMusicPaused(false)
      return
    }
    if (musicPlaying) {
      soundEngine.stopBackgroundMusic()
      setMusicPaused(true)
    } else {
      soundEngine.startBackgroundMusic()
      soundEngine.setMusicVolume(musicVolume)
      setMusicPaused(false)
    }
  }

  const handleVolumeChange = (e) => {
    const val = parseFloat(e.target.value)
    setMusicVolume(val)
    soundEngine.setMusicVolume(val)
  }

  return (
    <div className="mn-invite-page">
      {/* Subtle luminous background ribbons & soft gold/sapphire ambient blobs */}
      <div className="mn-invite-backdrop" aria-hidden="true">
        <div className="mn-soft-blob mn-blob-blue" />
        <div className="mn-soft-blob mn-blob-gold" />
        <div className="mn-gold-grid-tint" />
      </div>

      {/* Minimal Royal Top Navbar */}
      <header className="mn-invite-nav">
        <a href="#top" className="mn-nav-brand">
          <span className="mn-nav-monogram">
            {eventData.celebrantName
              .split(' ')
              .map((w) => w[0])
              .join('')
              .slice(0, 2)}
          </span>
          <span className="mn-nav-name">{eventData.shortName}</span>
        </a>

        <nav className="mn-nav-links" aria-label="Invitation sections">
          <a href="#message">Invitation</a>
          <a href="#details">Details</a>
          <a href="#itinerary">Itinerary</a>
        </nav>

        <div className="mn-nav-actions">
          <button
            type="button"
            className={`mn-icon-btn ${soundEnabled ? 'is-active' : ''}`}
            onClick={() => onToggleSound(!soundEnabled)}
            title={soundEnabled ? 'Mute sound' : 'Play Happy Birthday song'}
            aria-label={soundEnabled ? 'Mute sound' : 'Play Happy Birthday song'}
          >
            {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>
        </div>
      </header>

      {/* Ornate Split Royal Hero with Birthday Boy's Portrait */}
      <section id="top" className="mn-hero">
        <div className="mn-hero-card">
          <div className="mn-corner-ornament mn-corner-tl" aria-hidden="true" />
          <div className="mn-corner-ornament mn-corner-tr" aria-hidden="true" />
          <div className="mn-corner-ornament mn-corner-bl" aria-hidden="true" />
          <div className="mn-corner-ornament mn-corner-br" aria-hidden="true" />

          <div className="mn-hero-grid">
            <motion.div
              className="mn-hero-content"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="mn-eyebrow-badge">
                <Sparkles size={13} />
                <span>Royal Birthday Invitation</span>
              </div>

              <span className="mn-hero-script">You&apos;re Invited to Celebrate</span>

              <h1 className="mn-hero-name">
                <span className="mn-sapphire-gold-text">{eventData.celebrantName}</span>
              </h1>

              <div className="mn-milestone-ribbon">
                <span className="mn-ribbon-line" />
                <strong>{eventData.milestone}</strong>
                <span className="mn-ribbon-line" />
              </div>

              <p className="mn-hero-tagline">{eventData.tagline}</p>

              <div className="mn-hero-meta">
                <span>
                  <Calendar size={15} /> {eventData.displayDate}
                </span>
                <span>
                  <Clock size={15} /> {eventData.displayTime}
                </span>
                <span>
                  <MapPin size={15} /> {eventData.venueShort}
                </span>
              </div>

              {/* Luxury Countdown Timer */}
              <div className="mn-countdown-grid" role="timer" aria-label="Countdown to the celebration">
                {[
                  { label: 'Days', value: pad(countdown.days) },
                  { label: 'Hours', value: pad(countdown.hours) },
                  { label: 'Mins', value: pad(countdown.minutes) },
                  { label: 'Secs', value: pad(countdown.seconds) },
                ].map((item) => (
                  <div key={item.label} className="mn-countdown-box">
                    <span className="mn-countdown-num">{item.value}</span>
                    <span className="mn-countdown-label">{item.label}</span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Regal Gold-Framed Birthday Boy Portrait */}
            <motion.div
              className="mn-hero-photo-wrap"
              initial={{ opacity: 0, scale: 0.94, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="mn-photo-outer-ring" aria-hidden="true" />
              <div className="mn-photo-card">
                <img
                  src={eventData.photo}
                  alt={`${eventData.celebrantName} — Birthday Portrait`}
                  className="mn-birthday-photo"
                />
                <div className="mn-photo-badge">
                  <strong>{eventData.shortName}</strong>
                  <span>{eventData.milestone}</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Fancy Invitation Message for Party Guests ("Invitors") */}
      <section id="message" className="mn-section">
        <div className="mn-container mn-container-narrow">
          <motion.div
            className="mn-royal-letter-card"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.75 }}
          >
            <div className="mn-letter-inner-border">
              <div className="mn-crest-seal" aria-hidden="true">
                <Sparkles size={18} />
              </div>

              <span className="mn-section-kicker">Invitation Note</span>
              <h2 className="mn-letter-greeting">{eventData.guestMessage.greeting}</h2>

              {eventData.guestMessage.body.map((paragraph, i) => (
                <p key={i} className="mn-letter-body">
                  {paragraph}
                </p>
              ))}

              <div className="mn-letter-divider">
                <span />
                <i className="mn-diamond" />
                <span />
              </div>

              <p className="mn-letter-closing">{eventData.guestMessage.closing}</p>
              <p className="mn-letter-signature">{eventData.guestMessage.signature}</p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Fancy Event Details */}
      <section id="details" className="mn-section">
        <div className="mn-container">
          <div className="mn-section-head">
            <span className="mn-section-kicker">Celebration Details</span>
            <h2 className="mn-section-title">When &amp; Dress Code</h2>
          </div>

          <div className="mn-details-grid">
            <div className="mn-card mn-detail-card">
              <div className="mn-icon-circle">
                <Calendar size={22} />
              </div>
              <h3>Date</h3>
              <p>{eventData.displayDate}</p>
            </div>
            <div className="mn-card mn-detail-card">
              <div className="mn-icon-circle">
                <Clock size={22} />
              </div>
              <h3>Time</h3>
              <p>{eventData.displayTime}</p>
            </div>
            <div className="mn-card mn-detail-card">
              <div className="mn-icon-circle">
                <Shirt size={22} />
              </div>
              <h3>Dress Code</h3>
              <p>{eventData.dressCode}</p>
            </div>
            <div className="mn-card mn-detail-card">
              <div className="mn-icon-circle">
                <MapPin size={22} />
              </div>
              <h3>Venue</h3>
              <p>{eventData.venueShort}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Evening Itinerary */}
      <section id="itinerary" className="mn-section">
        <div className="mn-container mn-container-narrow">
          <div className="mn-section-head">
            <span className="mn-section-kicker">The Schedule</span>
            <h2 className="mn-section-title">Evening Itinerary</h2>
          </div>

          <div className="mn-card mn-timeline-card">
            <div className="mn-timeline">
              {eventData.schedule.map((slot) => (
                <div key={slot.time} className="mn-timeline-row">
                  <div className="mn-timeline-time">{slot.time}</div>
                  <div className="mn-timeline-dot" aria-hidden="true" />
                  <div className="mn-timeline-content">
                    <strong>{slot.title}</strong>
                    <span>{slot.detail}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Surprise Replay Callout */}
      <section className="mn-replay-section">
        <div className="mn-container mn-container-narrow">
          <div className="mn-replay-card">
            <span className="mn-script-kicker">Relive the Magic</span>
            <p className="mn-replay-text">
              Want to watch the 3D balloons &amp; fireworks celebration again?
            </p>
            <button
              type="button"
              className="mn-cta-primary"
              onClick={onReplayCelebration}
            >
              <span className="mn-cta-shimmer" aria-hidden="true" />
              <RotateCcw size={17} />
              <span>Replay Surprise Animation</span>
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mn-footer">
        <p className="mn-footer-brand">{eventData.celebrantName} · {eventData.milestone}</p>
        <p className="mn-footer-sub">Crafted with elegance · KandD Moments</p>
      </footer>

      {/* Floating Happy Birthday Song Music Player */}
      <div className="mn-music-dock" role="region" aria-label="Happy Birthday Song Player">
        <button
          type="button"
          className="mn-music-play-btn"
          onClick={handleToggleMusic}
          aria-label={musicPlaying ? 'Pause Happy Birthday song' : 'Play Happy Birthday song'}
        >
          {musicPlaying ? <Pause size={15} /> : <Play size={15} />}
        </button>
        <div className="mn-music-info">
          <span className="mn-music-title">
            <Music size={12} /> {eventData.music.trackTitle}
          </span>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={musicVolume}
            onChange={handleVolumeChange}
            className="mn-music-slider"
            aria-label="Music volume"
          />
        </div>
      </div>
    </div>
  )
}
