import React from 'react'

/**
 * Graceful fallback displayed on devices without WebGL support or when a GPU context fails.
 * Preserves the luxury midnight navy & gold celebration atmosphere with lightweight CSS effects.
 */
export default function WebGLFallback({ stage }) {
  const isCelebrating = stage === 'celebrating' || stage === 'reveal'

  return (
    <div
      className={`mn-fallback-bg ${isCelebrating ? 'mn-fallback-celebrating' : ''}`}
      aria-hidden="true"
    >
      <div className="mn-fallback-glow mn-fallback-glow-gold" />
      <div className="mn-fallback-glow mn-fallback-glow-blue" />
      <div className="mn-fallback-stars" />
    </div>
  )
}
