import React, { useState, useEffect, useCallback } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { EVENT_DATA } from './data/eventData'
import CelebrationIntro from './themes/mens/CelebrationIntro'
import MensInvitation from './themes/mens/MensInvitation'
import { soundEngine } from './themes/mens/soundEngine'
import './themes/mens/mensTheme.css'

/**
 * Reusable Birthday Invitation entry point.
 * Keeps the Men's Midnight & Gold 3D theme cleanly isolated inside `src/themes/mens/`
 * so additional themes (e.g., an existing women's theme) can be selected independently.
 */
export default function App() {
  const [view, setView] = useState('celebration') // 'celebration' | 'invitation'
  const [celebrationKey, setCelebrationKey] = useState(1)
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

  const handleReplayCelebration = useCallback(() => {
    setCelebrationKey((k) => k + 1)
    setView('celebration')
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [])

  return (
    <AnimatePresence mode="wait">
      {view === 'celebration' ? (
        <motion.main
          key={`celebration-${celebrationKey}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.03 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        >
          <CelebrationIntro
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
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        >
          <MensInvitation
            eventData={EVENT_DATA}
            soundEnabled={soundEnabled}
            onToggleSound={handleToggleSound}
            onReplayCelebration={handleReplayCelebration}
          />
        </motion.main>
      )}
    </AnimatePresence>
  )
}
