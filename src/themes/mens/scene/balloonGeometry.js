import * as THREE from 'three'

/**
 * Generates a realistic teardrop/pear 3D balloon profile using LatheGeometry.
 * Shared across all balloon instances to minimize GPU memory and draw overhead.
 */
export function createBalloonGeometry(radialSegments = 36) {
  const points = [
    new THREE.Vector2(0.001, -0.82), // bottom lip hole inner
    new THREE.Vector2(0.11, -0.85),  // lip flare
    new THREE.Vector2(0.135, -0.81), // lip rim
    new THREE.Vector2(0.085, -0.74), // neck pinch
    new THREE.Vector2(0.11, -0.68),  // knot base
    new THREE.Vector2(0.24, -0.52),  // lower taper
    new THREE.Vector2(0.46, -0.26),  // lower belly
    new THREE.Vector2(0.64, 0.04),   // mid lower
    new THREE.Vector2(0.71, 0.34),   // widest upper body
    new THREE.Vector2(0.64, 0.62),   // upper shoulder
    new THREE.Vector2(0.43, 0.84),   // crown taper
    new THREE.Vector2(0.18, 0.94),   // top curve
    new THREE.Vector2(0.001, 0.96),  // apex
  ]

  const geometry = new THREE.LatheGeometry(points, radialSegments)
  geometry.computeVertexNormals()
  return geometry
}

/**
 * Creates a gently curving hanging string geometry for realistic depth and sway.
 */
export function createBalloonStringGeometry(length = 2.6) {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.82, 0),
    new THREE.Vector3(0.05, -0.82 - length * 0.25, 0.03),
    new THREE.Vector3(-0.06, -0.82 - length * 0.52, -0.02),
    new THREE.Vector3(0.04, -0.82 - length * 0.78, 0.04),
    new THREE.Vector3(-0.02, -0.82 - length, 0),
  ])
  return new THREE.TubeGeometry(curve, 20, 0.009, 6, false)
}

/**
 * Creates a soft radial glow sprite texture for particles and fireworks.
 */
export function createGlowTexture() {
  const size = 64
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')

  const gradient = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2
  )
  gradient.addColorStop(0, 'rgba(255, 255, 255, 1)')
  gradient.addColorStop(0.22, 'rgba(255, 248, 220, 0.92)')
  gradient.addColorStop(0.55, 'rgba(255, 215, 120, 0.35)')
  gradient.addColorStop(1, 'rgba(0, 0, 0, 0)')

  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, size, size)

  const texture = new THREE.CanvasTexture(canvas)
  texture.needsUpdate = true
  return texture
}

/**
 * Checks whether the current browser supports WebGL rendering.
 */
export function isWebGLAvailable() {
  try {
    const canvas = document.createElement('canvas')
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    )
  } catch {
    return false
  }
}
