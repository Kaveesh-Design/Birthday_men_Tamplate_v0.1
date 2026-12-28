import React, { useMemo, useRef, useEffect, useCallback } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import {
  createBalloonGeometry,
  createBalloonStringGeometry,
  createGlowTexture,
} from './balloonGeometry'

/* Masculine luxury balloon material presets (zero pink/rose) */
const BALLOON_PALETTE = [
  { name: 'gold', color: '#D4AF37', metalness: 0.92, roughness: 0.14, clearcoat: 1.0, emissive: '#3d2e05', emissiveIntensity: 0.2 },
  { name: 'royal', color: '#133C73', metalness: 0.35, roughness: 0.14, clearcoat: 1.0, emissive: '#061529', emissiveIntensity: 0.18 },
  { name: 'silver', color: '#C6CDD6', metalness: 0.95, roughness: 0.12, clearcoat: 1.0, emissive: '#1d242e', emissiveIntensity: 0.15 },
  { name: 'obsidian', color: '#10151F', metalness: 0.55, roughness: 0.1, clearcoat: 1.0, emissive: '#05080f', emissiveIntensity: 0.12 },
  { name: 'electric', color: '#287FD8', metalness: 0.42, roughness: 0.14, clearcoat: 1.0, emissive: '#0a2b54', emissiveIntensity: 0.22 },
  { name: 'champagne', color: '#E5CA78', metalness: 0.88, roughness: 0.16, clearcoat: 0.95, emissive: '#2e2408', emissiveIntensity: 0.18 },
  { name: 'emerald', color: '#0F6B5D', metalness: 0.4, roughness: 0.15, clearcoat: 1.0, emissive: '#04241f', emissiveIntensity: 0.18 },
  { name: 'copper', color: '#B87333', metalness: 0.86, roughness: 0.17, clearcoat: 0.95, emissive: '#2e1604', emissiveIntensity: 0.16 },
]

/* Firework burst color themes */
const FIREWORK_PALETTES = [
  ['#FFD966', '#D4AF37', '#FFFFFF'],
  ['#C0C7D1', '#FFFFFF', '#8CC8FF'],
  ['#318CE7', '#104E9E', '#E3F2FF'],
  ['#D4AF37', '#318CE7', '#FFFFFF'],
  ['#F5D26B', '#C0C7D1', '#FFAE42'],
  ['#34D399', '#D4AF37', '#E6FFF5'],
]

const CONFETTI_COLORS = ['#D4AF37', '#F2D675', '#C0C7D1', '#318CE7', '#174A8B', '#FFFFFF']

/* Ambient floating golden particles */
function AmbientGoldParticles({ count = 130, glowTexture, reducedMotion }) {
  const pointsRef = useRef(null)

  const { positions, speeds, phases } = useMemo(() => {
    const pos = new Float32Array(count * 3)
    const spd = new Float32Array(count)
    const phs = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 26
      pos[i * 3 + 1] = (Math.random() - 0.5) * 16
      pos[i * 3 + 2] = -2 - Math.random() * 14
      spd[i] = 0.08 + Math.random() * 0.22
      phs[i] = Math.random() * Math.PI * 2
    }
    return { positions: pos, speeds: spd, phases: phs }
  }, [count])

  useFrame((state, delta) => {
    if (!pointsRef.current || reducedMotion) return
    const dt = Math.min(delta, 0.05)
    const arr = pointsRef.current.geometry.attributes.position.array
    const t = state.clock.elapsedTime
    for (let i = 0; i < count; i++) {
      arr[i * 3 + 1] += speeds[i] * dt * 0.65
      arr[i * 3] += Math.sin(t * 0.5 + phases[i]) * dt * 0.08
      if (arr[i * 3 + 1] > 8.5) {
        arr[i * 3 + 1] = -8.5
      }
    }
    pointsRef.current.geometry.attributes.position.needsUpdate = true
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          array={positions}
          count={count}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        map={glowTexture}
        color="#E6C96E"
        size={0.18}
        transparent
        opacity={0.62}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
      />
    </points>
  )
}

/* Individual clickable 3D balloon */
function BalloonItem({
  data,
  geometry,
  stringGeometry,
  stage,
  onBalloonClick,
  reducedMotion,
}) {
  const groupRef = useRef(null)
  const wobbleRef = useRef(0)
  const launchedRef = useRef(false)
  const posRef = useRef(new THREE.Vector3(data.x, data.y, data.z))
  const velRef = useRef(new THREE.Vector3(data.driftX, 0, data.driftZ))
  const hoverRef = useRef(false)
  const scaleRef = useRef(data.scale)
  const popScaleBoostRef = useRef(0)

  const preset = BALLOON_PALETTE[data.colorIndex % BALLOON_PALETTE.length]

  useEffect(() => {
    if (stage === 'intro') {
      launchedRef.current = false
      posRef.current.set(data.x, data.y, data.z)
      velRef.current.set(data.driftX, 0, data.driftZ)
      wobbleRef.current = 0
      popScaleBoostRef.current = 0
    } else if (stage === 'celebrating' || stage === 'reveal') {
      if (!launchedRef.current) {
        launchedRef.current = true
        velRef.current.set(
          data.driftX * 1.4,
          data.launchSpeed,
          data.driftZ * 0.6
        )
        wobbleRef.current = 0.8 + Math.random() * 0.6
      }
    }
  }, [stage, data])

  useFrame((state, delta) => {
    if (!groupRef.current) return
    const dt = Math.min(delta, 0.05)
    const t = state.clock.elapsedTime
    const p = posRef.current

    if (stage === 'intro') {
      const bob = reducedMotion ? 0 : Math.sin(t * data.bobSpeed + data.phase) * 0.28
      const swayX = reducedMotion ? 0 : Math.cos(t * data.swaySpeed + data.phase) * 0.14
      p.x = THREE.MathUtils.lerp(p.x, data.x + swayX, dt * 2.5)
      p.y = THREE.MathUtils.lerp(p.y, data.y + bob, dt * 2.5)
      p.z = data.z

      const targetRotZ = reducedMotion ? 0 : Math.sin(t * data.swaySpeed + data.phase) * 0.11 + wobbleRef.current * Math.sin(t * 14) * 0.24
      const targetRotX = reducedMotion ? 0 : Math.cos(t * 0.6 + data.phase) * 0.06
      groupRef.current.rotation.z = THREE.MathUtils.lerp(groupRef.current.rotation.z, targetRotZ, dt * 6)
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetRotX, dt * 6)
      groupRef.current.rotation.y += dt * data.spinSpeed * (reducedMotion ? 0.1 : 1)
      wobbleRef.current = Math.max(0, wobbleRef.current - dt * 1.2)
    } else {
      // Rising physics with gentle buoyancy acceleration and lateral sway
      const targetVy = data.isWave ? data.launchSpeed * 0.92 : data.launchSpeed * 1.18
      velRef.current.y = THREE.MathUtils.lerp(velRef.current.y, targetVy, dt * 1.6)
      const swayForce = Math.sin(t * data.swaySpeed * 2.1 + data.phase) * 0.42
      p.x += (velRef.current.x + swayForce) * dt
      p.y += velRef.current.y * dt
      p.z += velRef.current.z * dt

      groupRef.current.rotation.z =
        Math.sin(t * 2.1 + data.phase) * 0.18 +
        velRef.current.x * -0.06 +
        wobbleRef.current * Math.sin(t * 16) * 0.22
      groupRef.current.rotation.x = Math.cos(t * 1.4 + data.phase) * 0.09
      groupRef.current.rotation.y += dt * (data.spinSpeed * 2.2)
      wobbleRef.current = Math.max(0, wobbleRef.current - dt * 0.9)

      // Recycle wave balloons from below during celebrating/reveal for a lush continuous sky
      if (data.isWave && p.y > 10.5) {
        p.y = -9.5 - Math.random() * 4.5
        p.x = data.x + (Math.random() - 0.5) * 3.2
      }
    }

    popScaleBoostRef.current = Math.max(0, popScaleBoostRef.current - dt * 3.5)
    const hoverBoost = hoverRef.current && stage === 'intro' ? 1.07 : 1.0
    scaleRef.current = THREE.MathUtils.lerp(
      scaleRef.current,
      data.scale * hoverBoost + popScaleBoostRef.current * 0.14,
      dt * 8
    )

    groupRef.current.position.copy(p)
    groupRef.current.scale.setScalar(scaleRef.current)
  })

  const handlePointerDown = (e) => {
    e.stopPropagation()
    wobbleRef.current = 1.4
    popScaleBoostRef.current = 1.0
    if (onBalloonClick) {
      onBalloonClick([posRef.current.x, posRef.current.y, posRef.current.z], preset.color)
    }
  }

  return (
    <group
      ref={groupRef}
      position={[data.x, data.y, data.z]}
      onPointerDown={handlePointerDown}
      onPointerOver={() => {
        if (stage === 'intro') {
          hoverRef.current = true
          document.body.style.cursor = 'pointer'
        }
      }}
      onPointerOut={() => {
        hoverRef.current = false
        document.body.style.cursor = 'auto'
      }}
    >
      {/* Realistic glossy 3D balloon body */}
      <mesh geometry={geometry}>
        <meshPhysicalMaterial
          color={preset.color}
          metalness={preset.metalness}
          roughness={preset.roughness}
          clearcoat={preset.clearcoat}
          clearcoatRoughness={0.07}
          reflectivity={1}
          envMapIntensity={1.6}
          emissive={preset.emissive}
          emissiveIntensity={preset.emissiveIntensity}
        />
      </mesh>
      {/* Metallic tied collar / knot detail */}
      <mesh position={[0, -0.78, 0]}>
        <torusGeometry args={[0.088, 0.022, 8, 18]} />
        <meshStandardMaterial color="#D4AF37" metalness={0.95} roughness={0.2} />
      </mesh>
      {/* Curving hanging ribbon string */}
      <mesh geometry={stringGeometry}>
        <meshStandardMaterial
          color={data.colorIndex % 2 === 0 ? '#D4AF37' : '#C0C7D1'}
          metalness={0.7}
          roughness={0.35}
          transparent
          opacity={0.72}
        />
      </mesh>
    </group>
  )
}

/* Cluster of hero + rising wave 3D balloons */
function BalloonCluster({ stage, onBalloonClick, isMobile, reducedMotion }) {
  const geometry = useMemo(() => createBalloonGeometry(isMobile ? 28 : 38), [isMobile])
  const stringGeometry = useMemo(() => createBalloonStringGeometry(2.5), [])

  useEffect(() => {
    return () => {
      geometry.dispose()
      stringGeometry.dispose()
    }
  }, [geometry, stringGeometry])

  const balloons = useMemo(() => {
    const spread = isMobile ? 0.62 : 1.0
    // Carefully framed hero balloons leaving the center readable for headline text
    const heroSpecs = [
      { x: -5.4, y: 1.5, z: -1.4, scale: 1.02, colorIndex: 0 },
      { x: -3.9, y: -1.6, z: -0.4, scale: 0.92, colorIndex: 1 },
      { x: -6.3, y: -0.7, z: -2.8, scale: 0.85, colorIndex: 2 },
      { x: -4.4, y: 3.1, z: -2.2, scale: 0.78, colorIndex: 3 },
      { x: -2.6, y: -2.7, z: -1.1, scale: 0.78, colorIndex: 4 },
      { x: 5.2, y: 1.7, z: -1.3, scale: 1.05, colorIndex: 2 },
      { x: 3.9, y: -1.4, z: -0.3, scale: 0.95, colorIndex: 0 },
      { x: 6.1, y: -0.6, z: -2.6, scale: 0.86, colorIndex: 1 },
      { x: 4.3, y: 3.2, z: -2.4, scale: 0.8, colorIndex: 6 },
      { x: 2.5, y: -2.8, z: -1.2, scale: 0.76, colorIndex: 5 },
      { x: -1.5, y: 3.5, z: -3.2, scale: 0.7, colorIndex: 7 },
      { x: 1.6, y: 3.4, z: -3.4, scale: 0.68, colorIndex: 4 },
      { x: 0.1, y: -3.3, z: -2.2, scale: 0.72, colorIndex: 0 },
      { x: -4.9, y: -2.8, z: -2.5, scale: 0.82, colorIndex: 5 },
    ]

    const list = heroSpecs.map((spec, idx) => ({
      id: `hero-${idx}`,
      x: spec.x * spread,
      y: spec.y,
      z: spec.z,
      scale: spec.scale * (isMobile ? 0.78 : 1.0),
      colorIndex: spec.colorIndex,
      bobSpeed: 0.7 + Math.random() * 0.5,
      swaySpeed: 0.45 + Math.random() * 0.35,
      spinSpeed: (Math.random() - 0.5) * 0.25,
      phase: Math.random() * Math.PI * 2,
      driftX: (Math.random() - 0.5) * 0.65,
      driftZ: (Math.random() - 0.5) * 0.25,
      launchSpeed: 2.4 + Math.random() * 2.2,
      isWave: false,
    }))

    // Secondary rising wave that emerges from the bottom when celebration begins
    const waveCount = isMobile ? 14 : 22
    for (let i = 0; i < waveCount; i++) {
      const sideBias = (i % 2 === 0 ? -1 : 1) * (1.2 + Math.random() * 5.8)
      list.push({
        id: `wave-${i}`,
        x: sideBias * spread,
        y: -8.2 - i * 0.58 - Math.random() * 1.4,
        z: -1.6 - Math.random() * 5.2,
        scale: (0.6 + Math.random() * 0.48) * (isMobile ? 0.82 : 1.0),
        colorIndex: i % BALLOON_PALETTE.length,
        bobSpeed: 0.8 + Math.random() * 0.5,
        swaySpeed: 0.55 + Math.random() * 0.45,
        spinSpeed: (Math.random() - 0.5) * 0.35,
        phase: Math.random() * Math.PI * 2,
        driftX: (Math.random() - 0.5) * 0.9,
        driftZ: (Math.random() - 0.5) * 0.2,
        launchSpeed: 2.0 + Math.random() * 2.1,
        isWave: true,
      })
    }

    return list
  }, [isMobile])

  return (
    <group>
      {balloons.map((b) => (
        <BalloonItem
          key={b.id}
          data={b}
          geometry={geometry}
          stringGeometry={stringGeometry}
          stage={stage}
          onBalloonClick={onBalloonClick}
          reducedMotion={reducedMotion}
        />
      ))}
    </group>
  )
}

/* Explosive particle burst on balloon click / launch */
function BurstParticles({ bursts, glowTexture }) {
  const maxParticles = 500
  const pointsRef = useRef(null)
  const poolRef = useRef([])
  const cursorRef = useRef(0)

  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(maxParticles * 3)
    const col = new Float32Array(maxParticles * 3)
    for (let i = 0; i < maxParticles; i++) {
      pos[i * 3 + 1] = -999
    }
    poolRef.current = Array.from({ length: maxParticles }, () => ({
      active: false,
      x: 0,
      y: -999,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      life: 0,
      maxLife: 1,
      r: 1,
      g: 0.84,
      b: 0.3,
    }))
    return { positions: pos, colors: col }
  }, [])

  const lastBurstIdRef = useRef(0)

  useEffect(() => {
    if (!bursts.length) return
    const latest = bursts[bursts.length - 1]
    if (latest.id === lastBurstIdRef.current) return
    lastBurstIdRef.current = latest.id

    const [bx, by, bz] = latest.position
    const count = latest.count || 75
    const palette = [
      new THREE.Color('#D4AF37'),
      new THREE.Color('#F6DE8A'),
      new THREE.Color('#C0C7D1'),
      new THREE.Color('#FFFFFF'),
      new THREE.Color(latest.color || '#318CE7'),
    ]

    for (let i = 0; i < count; i++) {
      const idx = cursorRef.current % maxParticles
      cursorRef.current++
      const p = poolRef.current[idx]

      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      const speed = 2.0 + Math.random() * 5.2
      const c = palette[i % palette.length]

      p.active = true
      p.x = bx
      p.y = by
      p.z = bz
      p.vx = Math.sin(phi) * Math.cos(theta) * speed
      p.vy = Math.sin(phi) * Math.sin(theta) * speed + 1.0
      p.vz = Math.cos(phi) * speed * 0.65
      p.life = 0
      p.maxLife = 0.9 + Math.random() * 0.95
      p.r = c.r
      p.g = c.g
      p.b = c.b
    }
  }, [bursts])

  useFrame((_, delta) => {
    if (!pointsRef.current) return
    const dt = Math.min(delta, 0.05)
    const posArr = pointsRef.current.geometry.attributes.position.array
    const colArr = pointsRef.current.geometry.attributes.color.array
    const pool = poolRef.current

    for (let i = 0; i < maxParticles; i++) {
      const p = pool[i]
      if (!p.active) continue
      p.life += dt
      if (p.life >= p.maxLife) {
        p.active = false
        posArr[i * 3 + 1] = -999
        continue
      }
      p.vy -= 4.4 * dt
      p.vx *= 0.985
      p.vz *= 0.985
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.z += p.vz * dt

      const fade = 1 - p.life / p.maxLife
      posArr[i * 3] = p.x
      posArr[i * 3 + 1] = p.y
      posArr[i * 3 + 2] = p.z
      colArr[i * 3] = p.r * fade
      colArr[i * 3 + 1] = p.g * fade
      colArr[i * 3 + 2] = p.b * fade
    }

    pointsRef.current.geometry.attributes.position.needsUpdate = true
    pointsRef.current.geometry.attributes.color.needsUpdate = true
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" array={positions} count={maxParticles} itemSize={3} />
        <bufferAttribute attach="attributes-color" array={colors} count={maxParticles} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial
        map={glowTexture}
        vertexColors
        size={0.28}
        transparent
        opacity={0.95}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
      />
    </points>
  )
}

/* Full 3D fireworks system with launching rockets, glowing trails, spherical explosions & dynamic flash lighting */
function FireworksSystem({
  stage,
  glowTexture,
  isMobile,
  reducedMotion,
  onLaunchSound,
  onExplodeSound,
}) {
  const maxSparkles = isMobile ? 900 : 1600
  const maxRockets = 10
  const pointsRef = useRef(null)
  const rocketPointsRef = useRef(null)
  const flashLightRef = useRef(null)

  const stateRef = useRef({
    rockets: [],
    sparks: [],
    sparkCursor: 0,
    spawnTimer: 0.25,
    flashIntensity: 0,
  })

  const { sparkPositions, sparkColors, rocketPositions, rocketColors } = useMemo(() => {
    const sp = new Float32Array(maxSparkles * 3)
    const sc = new Float32Array(maxSparkles * 3)
    for (let i = 0; i < maxSparkles; i++) sp[i * 3 + 1] = -999

    const rp = new Float32Array(maxRockets * 3)
    const rc = new Float32Array(maxRockets * 3)
    for (let i = 0; i < maxRockets; i++) rp[i * 3 + 1] = -999

    stateRef.current.sparks = Array.from({ length: maxSparkles }, () => ({
      active: false,
      x: 0,
      y: -999,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      life: 0,
      maxLife: 1.5,
      r: 1,
      g: 0.9,
      b: 0.5,
      twinkle: 0,
    }))
    stateRef.current.rockets = Array.from({ length: maxRockets }, () => ({
      active: false,
      x: 0,
      y: -999,
      z: 0,
      vx: 0,
      vy: 0,
      targetY: 3,
      paletteIndex: 0,
      trailTimer: 0,
    }))

    return { sparkPositions: sp, sparkColors: sc, rocketPositions: rp, rocketColors: rc }
  }, [maxSparkles])

  const spawnSpark = (x, y, z, vx, vy, vz, color, maxLife) => {
    const s = stateRef.current
    const idx = s.sparkCursor % maxSparkles
    s.sparkCursor++
    const sp = s.sparks[idx]
    sp.active = true
    sp.x = x
    sp.y = y
    sp.z = z
    sp.vx = vx
    sp.vy = vy
    sp.vz = vz
    sp.life = 0
    sp.maxLife = maxLife
    sp.r = color.r
    sp.g = color.g
    sp.b = color.b
    sp.twinkle = Math.random() * 20
  }

  const detonate = (rocket) => {
    const paletteHex = FIREWORK_PALETTES[rocket.paletteIndex]
    const palette = paletteHex.map((hex) => new THREE.Color(hex))
    const count = isMobile ? 75 : 120
    const isRing = Math.random() > 0.65

    for (let i = 0; i < count; i++) {
      let vx, vy, vz
      if (isRing) {
        const angle = (i / count) * Math.PI * 2
        const speed = 3.2 + Math.random() * 1.4
        vx = Math.cos(angle) * speed
        vy = Math.sin(angle) * speed * 0.85
        vz = (Math.random() - 0.5) * 0.9
      } else {
        const theta = Math.random() * Math.PI * 2
        const phi = Math.acos(2 * Math.random() - 1)
        const speed = 1.6 + Math.pow(Math.random(), 0.45) * 4.4
        vx = Math.sin(phi) * Math.cos(theta) * speed
        vy = Math.sin(phi) * Math.sin(theta) * speed
        vz = Math.cos(phi) * speed * 0.8
      }
      const c = palette[i % palette.length]
      spawnSpark(rocket.x, rocket.y, rocket.z, vx, vy, vz, c, 1.3 + Math.random() * 0.95)
    }

    // Core flash light positioned at explosion
    if (flashLightRef.current) {
      flashLightRef.current.position.set(rocket.x, rocket.y, rocket.z + 2)
      flashLightRef.current.color.copy(palette[0])
      stateRef.current.flashIntensity = 3.2
    }

    if (onExplodeSound) {
      onExplodeSound(0.75 + Math.random() * 0.45)
    }
  }

  const launchRocket = () => {
    const s = stateRef.current
    const slot = s.rockets.find((r) => !r.active)
    if (!slot) return

    const isReveal = stage === 'reveal'
    // During reveal stage keep explosions framed to sides/upper sky so text stays unobstructed
    const xRange = isMobile ? 2.8 : 6.4
    let rx = (Math.random() - 0.5) * 2 * xRange
    if (isReveal && Math.abs(rx) < (isMobile ? 1.1 : 2.5)) {
      rx = (rx < 0 ? -1 : 1) * (isMobile ? 1.7 : 3.6 + Math.random() * 2.5)
    }

    slot.active = true
    slot.x = rx
    slot.y = -6.2
    slot.z = -3.5 - Math.random() * 3.8
    slot.vx = (Math.random() - 0.5) * 0.75
    slot.vy = 7.4 + Math.random() * 3.2
    slot.targetY = isReveal ? 1.6 + Math.random() * 2.8 : 0.8 + Math.random() * 3.6
    slot.paletteIndex = Math.floor(Math.random() * FIREWORK_PALETTES.length)
    slot.trailTimer = 0

    if (onLaunchSound) onLaunchSound()
  }

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    const s = stateRef.current
    const active = stage === 'celebrating' || stage === 'reveal'

    if (active && !reducedMotion) {
      s.spawnTimer -= dt
      if (s.spawnTimer <= 0) {
        launchRocket()
        if (stage === 'celebrating' && Math.random() > 0.52) {
          launchRocket()
        }
        s.spawnTimer = stage === 'celebrating' ? 0.55 + Math.random() * 0.6 : 1.4 + Math.random() * 1.15
      }
    }

    // Update launching rockets
    if (rocketPointsRef.current) {
      const rp = rocketPointsRef.current.geometry.attributes.position.array
      const rc = rocketPointsRef.current.geometry.attributes.color.array
      const goldColor = new THREE.Color('#FFE49E')

      for (let i = 0; i < maxRockets; i++) {
        const r = s.rockets[i]
        if (!r.active) {
          rp[i * 3 + 1] = -999
          continue
        }
        r.x += r.vx * dt
        r.y += r.vy * dt
        r.vy -= 1.2 * dt
        r.trailTimer -= dt
        if (r.trailTimer <= 0) {
          r.trailTimer = 0.025
          spawnSpark(
            r.x + (Math.random() - 0.5) * 0.08,
            r.y - 0.08,
            r.z,
            (Math.random() - 0.5) * 0.35,
            -0.8 - Math.random() * 0.6,
            (Math.random() - 0.5) * 0.2,
            goldColor,
            0.35 + Math.random() * 0.25
          )
        }

        if (r.y >= r.targetY || r.vy <= 1.0) {
          r.active = false
          rp[i * 3 + 1] = -999
          detonate(r)
        } else {
          rp[i * 3] = r.x
          rp[i * 3 + 1] = r.y
          rp[i * 3 + 2] = r.z
          rc[i * 3] = 1
          rc[i * 3 + 1] = 0.92
          rc[i * 3 + 2] = 0.7
        }
      }
      rocketPointsRef.current.geometry.attributes.position.needsUpdate = true
      rocketPointsRef.current.geometry.attributes.color.needsUpdate = true
    }

    // Update explosion sparks
    if (pointsRef.current) {
      const sp = pointsRef.current.geometry.attributes.position.array
      const sc = pointsRef.current.geometry.attributes.color.array
      const t = state.clock.elapsedTime

      for (let i = 0; i < maxSparkles; i++) {
        const p = s.sparks[i]
        if (!p.active) continue
        p.life += dt
        if (p.life >= p.maxLife) {
          p.active = false
          sp[i * 3 + 1] = -999
          continue
        }

        p.vy -= 1.85 * dt
        p.vx *= 0.978
        p.vy *= 0.978
        p.vz *= 0.978
        p.x += p.vx * dt
        p.y += p.vy * dt
        p.z += p.vz * dt

        const norm = p.life / p.maxLife
        const fade = Math.pow(1 - norm, 1.45)
        const twinkle = norm > 0.5 ? 0.72 + Math.sin(t * 28 + p.twinkle) * 0.28 : 1.0

        sp[i * 3] = p.x
        sp[i * 3 + 1] = p.y
        sp[i * 3 + 2] = p.z
        sc[i * 3] = p.r * fade * twinkle
        sc[i * 3 + 1] = p.g * fade * twinkle
        sc[i * 3 + 2] = p.b * fade * twinkle
      }

      pointsRef.current.geometry.attributes.position.needsUpdate = true
      pointsRef.current.geometry.attributes.color.needsUpdate = true
    }

    // Smoothly decay dynamic flash reflection light
    if (flashLightRef.current) {
      s.flashIntensity = THREE.MathUtils.lerp(s.flashIntensity, 0, dt * 3.8)
      flashLightRef.current.intensity = s.flashIntensity
    }
  })

  return (
    <group>
      <pointLight ref={flashLightRef} distance={24} decay={1.5} intensity={0} />
      <points ref={rocketPointsRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" array={rocketPositions} count={maxRockets} itemSize={3} />
          <bufferAttribute attach="attributes-color" array={rocketColors} count={maxRockets} itemSize={3} />
        </bufferGeometry>
        <pointsMaterial
          map={glowTexture}
          vertexColors
          size={0.42}
          transparent
          opacity={1}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          sizeAttenuation
        />
      </points>
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" array={sparkPositions} count={maxSparkles} itemSize={3} />
          <bufferAttribute attach="attributes-color" array={sparkColors} count={maxSparkles} itemSize={3} />
        </bufferGeometry>
        <pointsMaterial
          map={glowTexture}
          vertexColors
          size={0.34}
          transparent
          opacity={0.98}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          sizeAttenuation
        />
      </points>
    </group>
  )
}

/* Falling 3D metallic confetti ribbons via InstancedMesh */
function ConfettiSystem({ stage, isMobile, reducedMotion }) {
  const count = isMobile ? 95 : 170
  const meshRef = useRef(null)
  const dummy = useMemo(() => new THREE.Object3D(), [])

  const pieces = useMemo(() => {
    return Array.from({ length: count }, (_, i) => ({
      x: (Math.random() - 0.5) * 18,
      y: 7 + Math.random() * 14,
      z: -1 - Math.random() * 8,
      speedY: 1.0 + Math.random() * 1.4,
      swayAmp: 0.35 + Math.random() * 0.65,
      swayFreq: 0.8 + Math.random() * 1.4,
      rotSpeedX: (Math.random() - 0.5) * 4.5,
      rotSpeedY: (Math.random() - 0.5) * 4.5,
      rotSpeedZ: (Math.random() - 0.5) * 2.5,
      phase: Math.random() * Math.PI * 2,
      scaleX: 0.08 + Math.random() * 0.08,
      scaleY: 0.16 + Math.random() * 0.14,
      color: new THREE.Color(CONFETTI_COLORS[i % CONFETTI_COLORS.length]),
    }))
  }, [count])

  useEffect(() => {
    if (!meshRef.current) return
    pieces.forEach((p, i) => {
      meshRef.current.setColorAt(i, p.color)
    })
    if (meshRef.current.instanceColor) {
      meshRef.current.instanceColor.needsUpdate = true
    }
  }, [pieces])

  useFrame((state, delta) => {
    if (!meshRef.current) return
    const active = stage === 'celebrating' || stage === 'reveal'
    meshRef.current.visible = active
    if (!active || reducedMotion) return

    const dt = Math.min(delta, 0.05)
    const t = state.clock.elapsedTime

    for (let i = 0; i < count; i++) {
      const p = pieces[i]
      p.y -= p.speedY * dt
      if (p.y < -7.5) {
        p.y = 8.5 + Math.random() * 3.5
        p.x = (Math.random() - 0.5) * 18
      }

      dummy.position.set(
        p.x + Math.sin(t * p.swayFreq + p.phase) * p.swayAmp,
        p.y,
        p.z
      )
      dummy.rotation.set(
        t * p.rotSpeedX + p.phase,
        t * p.rotSpeedY + p.phase,
        t * p.rotSpeedZ
      )
      dummy.scale.set(p.scaleX, p.scaleY, 1)
      dummy.updateMatrix()
      meshRef.current.setMatrixAt(i, dummy.matrix)
    }
    meshRef.current.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={meshRef} args={[null, null, count]} visible={false}>
      <planeGeometry args={[1, 1]} />
      <meshStandardMaterial
        metalness={0.85}
        roughness={0.22}
        side={THREE.DoubleSide}
      />
    </instancedMesh>
  )
}

/* Responsive camera adjusting FOV cleanly for phones vs desktops */
function ResponsiveCamera() {
  const { camera, size } = useThree()
  useEffect(() => {
    const aspect = size.width / Math.max(size.height, 1)
    if (aspect < 0.75) {
      camera.fov = 58
      camera.position.set(0, 0, 12.2)
    } else if (aspect < 1.1) {
      camera.fov = 50
      camera.position.set(0, 0, 10.6)
    } else {
      camera.fov = 45
      camera.position.set(0, 0, 9.6)
    }
    camera.updateProjectionMatrix()
  }, [camera, size.width, size.height])
  return null
}

function SceneContent({
  stage,
  bursts,
  onBalloonClick,
  isMobile,
  reducedMotion,
  onLaunchSound,
  onExplodeSound,
}) {
  const glowTexture = useMemo(() => createGlowTexture(), [])

  useEffect(() => {
    return () => {
      glowTexture.dispose()
    }
  }, [glowTexture])

  return (
    <>
      <color attach="background" args={['#061020']} />
      <fog attach="fog" args={['#061020', 11, 24]} />

      <ResponsiveCamera />

      {/* Studio-style lighting for crisp highlights on glossy balloons */}
      <ambientLight intensity={0.36} color="#8fb5e6" />
      <directionalLight position={[6, 9, 8]} intensity={2.1} color="#fff6df" />
      <directionalLight position={[-7, 4, 5]} intensity={1.15} color="#3b82d6" />
      <pointLight position={[0, -5, 4]} intensity={0.95} color="#d4af37" distance={18} />

      {/* Procedural environment map for photorealistic metallic & clearcoat reflections */}
      <Environment resolution={128} frames={1}>
        <Lightformer intensity={2.6} position={[5, 6, 4]} scale={[6, 3, 1]} color="#fff3cf" />
        <Lightformer intensity={1.8} position={[-6, 3, 3]} scale={[5, 5, 1]} color="#318CE7" />
        <Lightformer intensity={1.5} position={[0, 8, -2]} scale={[12, 2, 1]} color="#ffffff" />
        <Lightformer intensity={1.2} position={[0, -6, 3]} scale={[10, 2, 1]} color="#d4af37" />
      </Environment>

      <AmbientGoldParticles
        count={isMobile ? 70 : 130}
        glowTexture={glowTexture}
        reducedMotion={reducedMotion}
      />

      <BalloonCluster
        stage={stage}
        onBalloonClick={onBalloonClick}
        isMobile={isMobile}
        reducedMotion={reducedMotion}
      />

      <BurstParticles bursts={bursts} glowTexture={glowTexture} />

      <FireworksSystem
        stage={stage}
        glowTexture={glowTexture}
        isMobile={isMobile}
        reducedMotion={reducedMotion}
        onLaunchSound={onLaunchSound}
        onExplodeSound={onExplodeSound}
      />

      <ConfettiSystem
        stage={stage}
        isMobile={isMobile}
        reducedMotion={reducedMotion}
      />
    </>
  )
}

export default function CelebrationScene({
  stage,
  bursts,
  onBalloonClick,
  isMobile,
  reducedMotion,
  onLaunchSound,
  onExplodeSound,
  onContextLost,
}) {
  const handleCreated = useCallback(
    ({ gl }) => {
      const dom = gl.domElement
      const onLost = (e) => {
        e.preventDefault()
        if (onContextLost) onContextLost()
      }
      dom.addEventListener('webglcontextlost', onLost, false)
    },
    [onContextLost]
  )

  return (
    <Canvas
      dpr={[1, isMobile ? 1.5 : 2]}
      camera={{ position: [0, 0, 9.6], fov: 45, near: 0.1, far: 50 }}
      gl={{
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.12,
      }}
      onCreated={handleCreated}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        display: 'block',
        touchAction: 'manipulation',
      }}
    >
      <SceneContent
        stage={stage}
        bursts={bursts}
        onBalloonClick={onBalloonClick}
        isMobile={isMobile}
        reducedMotion={reducedMotion}
        onLaunchSound={onLaunchSound}
        onExplodeSound={onExplodeSound}
      />
    </Canvas>
  )
}
