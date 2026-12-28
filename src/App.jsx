import React, { useState, useEffect, useCallback } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { EVENT_DATA } from './data/eventData'
import BookIntro from './themes/mens/BookIntro'
import MensInvitation from './themes/mens/MensInvitation'
import { soundEngine } from './themes/mens/soundEngine'
import './themes/mens/mensTheme.css'

/**
 * Luxury Midnight Black, Metallic Gold, Silver, Navy Blue & White Birthday Invitation.
 * Interactive 3D invitation book front page -> animated foil age reveal -> full invitation.
 */
export default function App() {
  const [view, setView] = useState('book') // 'book' | 'invitation'
  const [bookKey, setBookKey] = useState(1)
  const [soundEnabled, setSoundEnabled] = useState(false)

  useEffect(() => {
    return () => {
      soundEngine.dispose()
    }
  }, [])

  const handleToggleSound = useCallback((nextEnabled) => {
    setSoundEnabled(nextEnabled)
    soundEngine.setEnabled(nextEnabled)
    if (!nextEnabled) {
      soundEngine.stopBackgroundMusic()
    }
  }, [])

  const handleOpenInvitation = useCallback(() => {
    setView('invitation')
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [])

  const handleReplayBook = useCallback(() => {
    setBookKey((k) => k + 1)
    setView('book')
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [])

  return (
    <AnimatePresence mode="wait">
      {view === 'book' ? (
        <motion.main
          key={`book-${bookKey}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.03 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        >
          <BookIntro
            eventData={EVENT_DATA}
            soundEnabled={soundEnabled}
            onToggleSound={handleToggleSound}
            onOpenInvitation={handleOpenInvitation}
          />
        </motion.main>
      ) : (
        <motion.main
          key="invitation-view"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          <MensInvitation
            eventData={EVENT_DATA}
            soundEnabled={soundEnabled}
            onToggleSound={handleToggleSound}
            onReplayCelebration={handleReplayBook}
          />
        </motion.main>
      )}
    </AnimatePresence>
  )
}
