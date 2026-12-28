import React, { useState, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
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
  Copy,
  Check,
  ExternalLink,
  RotateCcw,
  ChevronDown,
  X,
  Send,
  Sparkles,
} from 'lucide-react'
import { soundEngine } from './soundEngine'

const STORAGE_KEY = 'kandd_mens_birthday_rsvp_v1'

function getTargetDate(isoString) {
  const parsed = new Date(isoString).getTime()
  const now = Date.now()
  if (!Number.isNaN(parsed) && parsed > now) return parsed
  // Fallback to 45 days in the future if event date has passed
  return now + 45 * 24 * 60 * 60 * 1000
}

function computeCountdown(targetMs) {
  const diff = Math.max(0, targetMs - Date.now())
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24)
  const minutes = Math.floor((diff / (1000 * 60)) % 60)
  const seconds = Math.floor((diff / 1000) % 60)
  return { days, hours, minutes, seconds }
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
  const [musicVolume, setMusicVolume] = useState(0.65)
  const [copiedAddress, setCopiedAddress] = useState(false)
  const [activePhoto, setActivePhoto] = useState(null)

  const [rsvp, setRsvp] = useState(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY)
      if (saved) return JSON.parse(saved)
    } catch {
      // ignore storage failures
    }
    return null
  })

  const [formState, setFormState] = useState({
    name: '',
    contact: '',
    attendance: 'attending',
    guests: '1',
    note: '',
  })
  const [formError, setFormError] = useState('')

  useEffect(() => {
    const id = window.setInterval(() => {
      setCountdown(computeCountdown(targetMs))
    }, 1000)
    return () => window.clearInterval(id)
  }, [targetMs])

  const handleToggleMusic = () => {
    if (!soundEnabled) {
      onToggleSound(true)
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

  const handleCopyAddress = async () => {
    const full = `${eventData.venue.name}, ${eventData.venue.addressLine1}, ${eventData.venue.addressLine2}`
    try {
      await navigator.clipboard.writeText(full)
    } catch {
      // fallback ignored
    }
    setCopiedAddress(true)
    window.setTimeout(() => setCopiedAddress(false), 2200)
  }

  const handleRsvpSubmit = (e) => {
    e.preventDefault()
    if (!formState.name.trim()) {
      setFormError('Please enter your name to confirm your RSVP.')
      return
    }
    setFormError('')
    const entry = {
      ...formState,
      name: formState.name.trim(),
      contact: formState.contact.trim(),
      note: formState.note.trim(),
      submittedAt: new Date().toISOString(),
    }
    setRsvp(entry)
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entry))
    } catch {
      // ignore storage failures
    }
    if (soundEnabled) {
      soundEngine.playRevealChime()
    }
  }

  const handleEditRsvp = () => {
    if (rsvp) {
      setFormState({
        name: rsvp.name || '',
        contact: rsvp.contact || '',
        attendance: rsvp.attendance || 'attending',
        guests: rsvp.guests || '1',
        note: rsvp.note || '',
      })
    }
    setRsvp(null)
  }

  return (
    <div className="mn-invite-page">
      {/* Subtle fixed ambient background glow */}
      <div className="mn-invite-backdrop" aria-hidden="true">
        <div className="mn-orb mn-orb-gold" />
        <div className="mn-orb mn-orb-blue" />
      </div>

      {/* Sleek Sticky Header */}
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
          <a href="#details">Details</a>
          <a href="#message">Message</a>
          <a href="#gallery">Gallery</a>
          <a href="#location">Location</a>
          <a href="#rsvp" className="mn-nav-rsvp">
            RSVP
          </a>
        </nav>

        <div className="mn-nav-actions">
          <button
            type="button"
            className="mn-icon-btn"
            onClick={onReplayCelebration}
            title="Replay 3D Celebration"
            aria-label="Replay 3D Celebration"
          >
            <RotateCcw size={16} />
          </button>
          <button
            type="button"
            className={`mn-icon-btn ${soundEnabled ? 'is-active' : ''}`}
            onClick={() => onToggleSound(!soundEnabled)}
            title={soundEnabled ? 'Mute sound' : 'Enable sound'}
            aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}
          >
            {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section id="top" className="mn-hero">
        <motion.div
          className="mn-hero-inner"
          initial={{ opacity: 0, y: 26 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="mn-eyebrow-badge">
            <Sparkles size={14} />
            <span>{eventData.milestone} Invitation</span>
          </div>

          <h1 className="mn-hero-name">
            <span className="mn-gold-gradient">{eventData.celebrantName}</span>
          </h1>

          <p className="mn-hero-tagline">{eventData.tagline}</p>

          <div className="mn-hero-divider">
            <span />
            <span className="mn-diamond" />
            <span />
          </div>

          <div className="mn-hero-meta">
            <span>
              <Calendar size={15} /> {eventData.displayDate}
            </span>
            <span>
              <Clock size={15} /> {eventData.displayTime}
            </span>
            <span>
              <MapPin size={15} /> {eventData.venue.name}
            </span>
          </div>

          {/* Live Countdown Timer */}
          <div className="mn-countdown-grid" role="timer" aria-label="Countdown to the celebration">
            {[
              { label: 'Days', value: pad(countdown.days) },
              { label: 'Hours', value: pad(countdown.hours) },
              { label: 'Minutes', value: pad(countdown.minutes) },
              { label: 'Seconds', value: pad(countdown.seconds) },
            ].map((item) => (
              <div key={item.label} className="mn-countdown-box">
                <span className="mn-countdown-num">{item.value}</span>
                <span className="mn-countdown-label">{item.label}</span>
              </div>
            ))}
          </div>

          <div className="mn-hero-ctas">
            <a href="#rsvp" className="mn-cta-primary">
              <span className="mn-cta-shimmer" aria-hidden="true" />
              <span>CONFIRM RSVP</span>
            </a>
            <button
              type="button"
              className="mn-cta-secondary"
              onClick={onReplayCelebration}
            >
              <RotateCcw size={16} />
              <span>Replay 3D Fireworks</span>
            </button>
          </div>

          <a href="#details" className="mn-scroll-cue" aria-label="Scroll to event details">
            <ChevronDown size={22} />
          </a>
        </motion.div>
      </section>

      {/* Event Details & Schedule */}
      <section id="details" className="mn-section">
        <div className="mn-container">
          <div className="mn-section-head">
            <span className="mn-section-kicker">The Evening</span>
            <h2 className="mn-section-title">Event Details</h2>
          </div>

          <div className="mn-details-grid">
            <div className="mn-glass-card mn-detail-card">
              <Calendar className="mn-detail-icon" size={24} />
              <h3>Date</h3>
              <p>{eventData.displayDate}</p>
            </div>
            <div className="mn-glass-card mn-detail-card">
              <Clock className="mn-detail-icon" size={24} />
              <h3>Time</h3>
              <p>{eventData.displayTime}</p>
            </div>
            <div className="mn-glass-card mn-detail-card">
              <Shirt className="mn-detail-icon" size={24} />
              <h3>Dress Code</h3>
              <p>{eventData.dressCode}</p>
            </div>
            <div className="mn-glass-card mn-detail-card">
              <MapPin className="mn-detail-icon" size={24} />
              <h3>Venue</h3>
              <p>{eventData.venue.name}</p>
            </div>
          </div>

          <div className="mn-glass-card mn-timeline-card">
            <h3 className="mn-timeline-heading">Evening Itinerary</h3>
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

      {/* Birthday Message */}
      <section id="message" className="mn-section">
        <div className="mn-container mn-container-narrow">
          <div className="mn-glass-card mn-message-card">
            <span className="mn-section-kicker">A Personal Note</span>
            <h2 className="mn-message-title">{eventData.message.heading}</h2>
            {eventData.message.paragraphs.map((para, i) => (
              <p key={i} className="mn-message-text">
                {para}
              </p>
            ))}
            <p className="mn-message-signature">{eventData.message.signature}</p>
            <p className="mn-message-host">{eventData.hostLine}</p>
          </div>
        </div>
      </section>

      {/* Photo Gallery */}
      <section id="gallery" className="mn-section">
        <div className="mn-container">
          <div className="mn-section-head">
            <span className="mn-section-kicker">Highlights</span>
            <h2 className="mn-section-title">Moments Gallery</h2>
          </div>

          <div className="mn-gallery-grid">
            {eventData.gallery.map((item) => (
              <button
                key={item.id}
                type="button"
                className="mn-gallery-item"
                style={{ background: item.bg }}
                onClick={() => setActivePhoto(item)}
              >
                <div
                  className="mn-gallery-accent-ring"
                  style={{ borderColor: `${item.accent}55` }}
                  aria-hidden="true"
                />
                <span className="mn-gallery-year" style={{ color: item.accent }}>
                  {item.year}
                </span>
                <div className="mn-gallery-caption">
                  <strong>{item.title}</strong>
                  <span>{item.subtitle}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Location & Venue */}
      <section id="location" className="mn-section">
        <div className="mn-container">
          <div className="mn-section-head">
            <span className="mn-section-kicker">Where to Find Us</span>
            <h2 className="mn-section-title">Location &amp; Venue</h2>
          </div>

          <div className="mn-location-grid">
            <div className="mn-glass-card mn-location-info">
              <div className="mn-location-badge">
                <MapPin size={18} />
                <span>Venue Address</span>
              </div>
              <h3>{eventData.venue.name}</h3>
              <p className="mn-location-line">{eventData.venue.addressLine1}</p>
              <p className="mn-location-line">{eventData.venue.addressLine2}</p>
              <p className="mn-location-note">{eventData.venue.parkingNote}</p>

              <div className="mn-location-actions">
                <a
                  href={eventData.venue.mapUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mn-cta-primary mn-btn-sm"
                >
                  <ExternalLink size={15} />
                  <span>Open in Maps</span>
                </a>
                <button
                  type="button"
                  className="mn-cta-secondary mn-btn-sm"
                  onClick={handleCopyAddress}
                >
                  {copiedAddress ? <Check size={15} /> : <Copy size={15} />}
                  <span>{copiedAddress ? 'Copied!' : 'Copy Address'}</span>
                </button>
              </div>
            </div>

            <div className="mn-glass-card mn-map-visual" aria-label="Stylized venue location card">
              <div className="mn-map-grid-lines" aria-hidden="true" />
              <div className="mn-map-pin-pulse">
                <div className="mn-map-pin-ring" />
                <div className="mn-map-pin-core">
                  <MapPin size={22} />
                </div>
              </div>
              <div className="mn-map-overlay-label">
                <strong>{eventData.venue.name}</strong>
                <span>{eventData.venue.addressLine2}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* RSVP Section */}
      <section id="rsvp" className="mn-section mn-section-last">
        <div className="mn-container mn-container-narrow">
          <div className="mn-section-head">
            <span className="mn-section-kicker">Save Your Spot</span>
            <h2 className="mn-section-title">RSVP</h2>
          </div>

          <div className="mn-glass-card mn-rsvp-card">
            {rsvp ? (
              <motion.div
                className="mn-rsvp-success"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
              >
                <div className="mn-success-icon">
                  <Check size={28} />
                </div>
                <h3>
                  {rsvp.attendance === 'attending'
                    ? `We can't wait to celebrate with you, ${rsvp.name}!`
                    : `Thank you for letting us know, ${rsvp.name}.`}
                </h3>
                <p>
                  {rsvp.attendance === 'attending'
                    ? `Confirmed for ${rsvp.guests} ${Number(rsvp.guests) === 1 ? 'guest' : 'guests'}.`
                    : 'You will be missed — raising a glass in your honor.'}
                </p>
                {rsvp.note && (
                  <blockquote className="mn-rsvp-note-preview">&ldquo;{rsvp.note}&rdquo;</blockquote>
                )}
                <button
                  type="button"
                  className="mn-cta-secondary mn-btn-sm"
                  onClick={handleEditRsvp}
                >
                  Update Response
                </button>
              </motion.div>
            ) : (
              <form className="mn-rsvp-form" onSubmit={handleRsvpSubmit} noValidate>
                <div className="mn-form-row">
                  <label className="mn-field">
                    <span>Full Name *</span>
                    <input
                      type="text"
                      placeholder="Enter your name"
                      value={formState.name}
                      onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                      required
                    />
                  </label>
                  <label className="mn-field">
                    <span>Email or Phone</span>
                    <input
                      type="text"
                      placeholder="name@example.com"
                      value={formState.contact}
                      onChange={(e) => setFormState({ ...formState, contact: e.target.value })}
                    />
                  </label>
                </div>

                <div className="mn-form-row">
                  <div className="mn-field">
                    <span>Attendance</span>
                    <div className="mn-toggle-group">
                      <button
                        type="button"
                        className={formState.attendance === 'attending' ? 'is-selected' : ''}
                        onClick={() => setFormState({ ...formState, attendance: 'attending' })}
                      >
                        Count Me In
                      </button>
                      <button
                        type="button"
                        className={formState.attendance === 'declining' ? 'is-selected' : ''}
                        onClick={() => setFormState({ ...formState, attendance: 'declining' })}
                      >
                        Can&apos;t Make It
                      </button>
                    </div>
                  </div>

                  <label className="mn-field">
                    <span>Number of Guests</span>
                    <select
                      value={formState.guests}
                      onChange={(e) => setFormState({ ...formState, guests: e.target.value })}
                      disabled={formState.attendance === 'declining'}
                    >
                      <option value="1">1 Guest</option>
                      <option value="2">2 Guests</option>
                      <option value="3">3 Guests</option>
                      <option value="4">4 Guests</option>
                    </select>
                  </label>
                </div>

                <label className="mn-field">
                  <span>Birthday Wish or Song Request</span>
                  <textarea
                    rows={3}
                    placeholder="Drop a message for the birthday legend..."
                    value={formState.note}
                    onChange={(e) => setFormState({ ...formState, note: e.target.value })}
                  />
                </label>

                {formError && <p className="mn-form-error">{formError}</p>}

                <button type="submit" className="mn-cta-primary mn-submit-btn">
                  <span className="mn-cta-shimmer" aria-hidden="true" />
                  <Send size={16} />
                  <span>Send RSVP</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mn-footer">
        <p className="mn-footer-brand">{eventData.celebrantName} · {eventData.milestone}</p>
        <p className="mn-footer-sub">Crafted with KandD Moments · Men&apos;s Midnight Gold Edition</p>
      </footer>

      {/* Floating Compact Music Player */}
      <div className="mn-music-dock" role="region" aria-label="Background music player">
        <button
          type="button"
          className="mn-music-play-btn"
          onClick={handleToggleMusic}
          aria-label={musicPlaying ? 'Pause music' : 'Play music'}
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

      {/* Gallery Lightbox */}
      <AnimatePresence>
        {activePhoto && (
          <motion.div
            className="mn-lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActivePhoto(null)}
          >
            <motion.div
              className="mn-lightbox-panel"
              style={{ background: activePhoto.bg }}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className="mn-lightbox-close"
                onClick={() => setActivePhoto(null)}
                aria-label="Close preview"
              >
                <X size={20} />
              </button>
              <span className="mn-gallery-year" style={{ color: activePhoto.accent }}>
                {activePhoto.year}
              </span>
              <h3>{activePhoto.title}</h3>
              <p>{activePhoto.subtitle}</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
