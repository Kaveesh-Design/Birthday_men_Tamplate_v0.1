import React from 'react'

/**
 * Lush CSS-based glossy balloon & sparkle fallback.
 * Guarantees a beautiful, animated front page even on devices where WebGL is disabled or lost.
 */
export default function WebGLFallback({ stage }) {
  const isCelebrating = stage === 'celebrating' || stage === 'reveal'
  const balloons = [
    { left: '10%', size: 78, color: 'radial-gradient(circle at 30% 28%, #60a5fa, #1d4ed8 58%, #0f2942)', delay: '0s' },
    { left: '24%', size: 92, color: 'radial-gradient(circle at 30% 28%, #fef3c7, #d4af37 55%, #8f6b10)', delay: '0.4s' },
    { left: '42%', size: 84, color: 'radial-gradient(circle at 30% 28%, #3b82f6, #0c2340 72%)', delay: '0.8s' },
    { left: '62%', size: 96, color: 'radial-gradient(circle at 30% 28%, #f8fafc, #94a3b8 65%, #475569)', delay: '0.2s' },
    { left: '78%', size: 82, color: 'radial-gradient(circle at 30% 28%, #fde68a, #c9a227 60%, #78550b)', delay: '0.6s' },
    { left: '88%', size: 72, color: 'radial-gradient(circle at 30% 28%, #38bdf8, #1d4ed8 65%)', delay: '1s' },
  ]

  return (
    <div
      className={`mn-fallback-bg ${isCelebrating ? 'is-launched' : ''}`}
      aria-hidden="true"
    >
      {balloons.map((b, i) => (
        <div
          key={i}
          className="mn-css-balloon"
          style={{
            left: b.left,
            width: b.size,
            height: b.size * 1.24,
            background: b.color,
            animationDelay: b.delay,
          }}
        >
          <span className="mn-css-balloon-string" />
        </div>
      ))}
    </div>
  )
}
