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
  Wine,
  Utensils,
  Cake,
  Disc3,
} from 'lucide-react'
import { soundEngine } from './soundEngine'
import floralBg from '../../assets/silver-white-floral-bg.jpg'

const ITINERARY_ICONS = [Wine, Utensils, Cake, Disc3]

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

  const ageDigits = String(eventData.age || 30).split('')
  const firstDigit = ageDigits[0] || '3'
  const restDigits = ageDigits.slice(1).join('') || '0'
  const monogram = eventData.celebrantName
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)

  return (
    <div className="lx-invite-page">
      {/* Fixed Silver & White Floral Silk Flat-lay Background */}
      <div className="lx-invite-backdrop" aria-hidden="true">
        <img src={floralBg} alt="" className="lx-floral-bg-fixed" />
        <div className="lx-invite-soft-veil" />
      </div>

      {/* Tiny Floating Sound Toggle (NO Navbar) */}
      <button
        type="button"
        className={`lx-floating-sound-btn ${soundEnabled ? 'is-active' : ''}`}
        onClick={() => onToggleSound(!soundEnabled)}
        title={soundEnabled ? 'Mute sound' : 'Play Happy Birthday song'}
        aria-label={soundEnabled ? 'Mute sound' : 'Play Happy Birthday song'}
      >
        {soundEnabled ? <Volume2 size={17} /> : <VolumeX size={17} />}
      </button>

      {/* ============ 1. LUXURY HERO: "YOU'RE INVITED TO CELEBRATE" ============ */}
      <section className="lx-hero">
        <motion.div
          className="lx-hero-frame"
          initial={{ opacity: 0, y: 26 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* Decorative Corner Gold Filigree */}
          <span className="lx-corner lx-c-tl" aria-hidden="true" />
          <span className="lx-corner lx-c-tr" aria-hidden="true" />
          <span className="lx-corner lx-c-bl" aria-hidden="true" />
          <span className="lx-corner lx-c-br" aria-hidden="true" />

          {/* Background Giant Staggered Foil Age Watermark */}
          <div className="lx-hero-watermark" aria-hidden="true">
            <span className="lx-wm-top">{firstDigit}</span>
            <span className="lx-wm-bot">{restDigits}</span>
          </div>

          <div className="lx-hero-grid">
            <div className="lx-hero-content">
              <div className="lx-crest-row">
                <span className="lx-monogram">{monogram}</span>
                <span className="lx-badge-pill">
                  <Sparkles size={12} /> {eventData.milestone}
                </span>
              </div>

              <span className="lx-hero-script">You&apos;re Invited to Celebrate</span>

              <h1 className="lx-hero-name lx-foil-gold-text">
                {eventData.celebrantName}
              </h1>

              <div className="lx-gold-rule">
                <span />
                <i />
                <span />
              </div>

              <p className="lx-hero-tagline">{eventData.tagline}</p>

              <div className="lx-hero-pills">
                <span>
                  <Calendar size={14} /> {eventData.displayDate}
                </span>
                <span>
                  <Clock size={14} /> {eventData.displayTime}
                </span>
                <span>
                  <MapPin size={14} /> {eventData.venueShort}
                </span>
              </div>

              {/* Luxury Countdown Tiles */}
              <div className="lx-countdown-grid" role="timer" aria-label="Countdown to the celebration">
                {[
                  { label: 'Days', value: pad(countdown.days) },
                  { label: 'Hours', value: pad(countdown.hours) },
                  { label: 'Mins', value: pad(countdown.minutes) },
                  { label: 'Secs', value: pad(countdown.seconds) },
                ].map((item) => (
                  <div key={item.label} className="lx-countdown-box">
                    <span className="lx-countdown-num">{item.value}</span>
                    <span className="lx-countdown-label">{item.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Luxury Gold-Bordered Arched Portrait */}
            <motion.div
              className="lx-portrait-wrap"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.95, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="lx-portrait-halo" aria-hidden="true" />
              <div className="lx-portrait-ring" aria-hidden="true" />
              <div className="lx-portrait-card">
                <img
                  src={eventData.photo}
                  alt={`${eventData.celebrantName} — Birthday Portrait`}
                  className="lx-portrait-img"
                />
                <div className="lx-portrait-caption">
                  <strong>{eventData.shortName}</strong>
                  <span>{eventData.age}{eventData.ordinal}</span>
                </div>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </section>

      {/* ============ 2. INVITATION NOTE FOR GUESTS ============ */}
      <section className="lx-section">
        <div className="lx-container lx-narrow">
          <motion.div
            className="lx-letter-border"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.75 }}
          >
            <div className="lx-letter-card">
              <div className="lx-seal" aria-hidden="true">
                <Sparkles size={18} />
              </div>
              <span className="lx-kicker">Invitation Note</span>
              <h2 className="lx-letter-greeting">{eventData.guestMessage.greeting}</h2>

              {eventData.guestMessage.body.map((para, i) => (
                <p key={i} className="lx-letter-body">
                  {para}
                </p>
              ))}

              <div className="lx-gold-rule lx-rule-center">
                <span />
                <i />
                <span />
              </div>

              <p className="lx-letter-closing">{eventData.guestMessage.closing}</p>
              <p className="lx-letter-signature">{eventData.guestMessage.signature}</p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ============ 3. LUXURY "WHEN & DRESS CODE" ============ */}
      <section className="lx-section">
        <div className="lx-container">
          <div className="lx-section-head">
            <span className="lx-section-script">Celebration Details</span>
            <h2 className="lx-section-title">When &amp; Dress Code</h2>
            <div className="lx-gold-rule lx-rule-center">
              <span />
              <i />
              <span />
            </div>
          </div>

          <div className="lx-details-grid">
            {[
              { icon: Calendar, label: 'Date', value: eventData.displayDate, note: 'Save the evening' },
              { icon: Clock, label: 'Time', value: eventData.displayTime, note: 'Doors open promptly' },
              { icon: Shirt, label: 'Dress Code', value: eventData.dressCode, note: 'Dress to impress' },
              { icon: MapPin, label: 'Venue', value: eventData.venueShort, note: 'Harbourfront deck' },
            ].map((item, idx) => {
              const Icon = item.icon
              return (
                <motion.div
                  key={item.label}
                  className="lx-detail-card"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.55, delay: idx * 0.08 }}
                >
                  <div className="lx-detail-topbar" aria-hidden="true" />
                  <div className="lx-detail-icon">
                    <Icon size={22} />
                  </div>
                  <span className="lx-detail-label">{item.label}</span>
                  <h3>{item.value}</h3>
                  <small>{item.note}</small>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ============ 4. GOLDEN VERTICAL "EVENING ITINERARY" ============ */}
      <section className="lx-section">
        <div className="lx-container lx-narrow">
          <div className="lx-section-head">
            <span className="lx-section-script">The Schedule</span>
            <h2 className="lx-section-title">Evening Itinerary</h2>
            <div className="lx-gold-rule lx-rule-center">
              <span />
              <i />
              <span />
            </div>
          </div>

          <div className="lx-timeline-wrap">
            <div className="lx-timeline-spine" aria-hidden="true" />
            {eventData.schedule.map((slot, idx) => {
              const Icon = ITINERARY_ICONS[idx % ITINERARY_ICONS.length]
              return (
                <motion.div
                  key={slot.time}
                  className="lx-timeline-item"
                  initial={{ opacity: 0, x: -18 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.55, delay: idx * 0.09 }}
                >
                  <div className="lx-timeline-node" aria-hidden="true">
                    <Icon size={17} />
                  </div>
                  <div className="lx-timeline-card">
                    <span className="lx-time-pill">{slot.time}</span>
                    <h3>{slot.title}</h3>
                    <p>{slot.detail}</p>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ============ 5. BOTTOM REPLAY BOOK BUTTON ============ */}
      <section className="lx-replay-section">
        <div className="lx-container lx-narrow">
          <div className="lx-replay-card">
            <span className="lx-section-script">Open Again</span>
            <p>Replay the luxury invitation book &amp; metallic age reveal</p>
            <button
              type="button"
              className="lx-gold-btn"
              onClick={onReplayCelebration}
            >
              <span className="lx-btn-shimmer" aria-hidden="true" />
              <RotateCcw size={16} />
              <span>Replay Invitation Book</span>
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="lx-footer">
        <p className="lx-footer-brand">{eventData.celebrantName} · {eventData.milestone}</p>
        <p className="lx-footer-sub">Crafted with elegance · KandD Moments</p>
      </footer>

      {/* Floating Happy Birthday Song Music Player */}
      <div className="lx-music-dock" role="region" aria-label="Happy Birthday Song Player">
        <button
          type="button"
          className="lx-music-play-btn"
          onClick={handleToggleMusic}
          aria-label={musicPlaying ? 'Pause Happy Birthday song' : 'Play Happy Birthday song'}
        >
          {musicPlaying ? <Pause size={15} /> : <Play size={15} />}
        </button>
        <div className="lx-music-info">
          <span className="lx-music-title">
            <Music size={12} /> {eventData.music.trackTitle}
          </span>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={musicVolume}
            onChange={handleVolumeChange}
            className="lx-music-slider"
            aria-label="Music volume"
          />
        </div>
      </div>
    </div>
  )
}
