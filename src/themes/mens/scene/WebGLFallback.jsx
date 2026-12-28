import React from 'react'

/**
 * Guaranteed glossy balloon & sparkle layer.
 * Displays instantly before WebGL paints its first frame (and permanently if WebGL is unavailable),
 * ensuring mobile users ALWAYS see a vibrant animated balloon surprise.
 */
export default function WebGLFallback({ stage, hidden = false }) {
  const isCelebrating = stage === 'celebrating'
  const balloons = [
    { left: '6%', top: '18%', size: 68, color: 'radial-gradient(circle at 30% 26%, #60a5fa, #1d4ed8 56%, #0c2340)', delay: '0s', dur: '3.8s' },
    { left: '22%', top: '10%', size: 80, color: 'radial-gradient(circle at 30% 26%, #fef3c7, #d4af37 54%, #8f6b10)', delay: '0.4s', dur: '4.2s' },
    { left: '42%', top: '20%', size: 74, color: 'radial-gradient(circle at 30% 26%, #3b82f6, #0c2340 74%)', delay: '0.8s', dur: '3.6s' },
    { left: '60%', top: '12%', size: 84, color: 'radial-gradient(circle at 30% 26%, #f8fafc, #94a3b8 65%, #475569)', delay: '0.2s', dur: '4.4s' },
    { left: '76%', top: '22%', size: 72, color: 'radial-gradient(circle at 30% 26%, #fde68a, #c9a227 58%, #78550b)', delay: '0.6s', dur: '4.0s' },
    { left: '14%', top: '40%', size: 64, color: 'radial-gradient(circle at 30% 26%, #2dd4bf, #0f766e 68%)', delay: '0.5s', dur: '3.9s' },
    { left: '70%', top: '42%', size: 66, color: 'radial-gradient(circle at 30% 26%, #60a5fa, #1e40af 68%)', delay: '0.9s', dur: '4.1s' },
  ]

  return (
    <div
      className={`mn-fallback-bg ${isCelebrating ? 'is-launched' : ''} ${hidden ? 'is-hidden' : ''}`}
      aria-hidden="true"
    >
      {balloons.map((b, i) => (
        <div
          key={i}
          className="mn-css-balloon"
          style={{
            left: b.left,
            top: b.top,
            width: b.size,
            height: b.size * 1.24,
            background: b.color,
            animationDelay: b.delay,
            animationDuration: b.dur,
          }}
        >
          <span className="mn-css-balloon-knot" />
          <span className="mn-css-balloon-string" />
        </div>
      ))}
    </div>
  )
}
