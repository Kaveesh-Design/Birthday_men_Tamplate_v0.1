import React, { useMemo, useRef, useEffect, useCallback } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import {
  createBalloonGeometry,
  createBalloonStringGeometry,
} from './balloonGeometry'

/* Extravagant royal masculine balloon finishes designed to gleam on white pearl backdrop */
const BALLOON_PALETTE = [
  { name: 'royal', color: '#1D4ED8', metalness: 0.34, roughness: 0.13, clearcoat: 1.0 },
  { name: 'gold', color: '#D4AF37', metalness: 0.92, roughness: 0.12, clearcoat: 1.0 },
  { name: 'navy', color: '#0C2340', metalness: 0.45, roughness: 0.12, clearcoat: 1.0 },
  { name: 'champagne', color: '#E8CC6B', metalness: 0.88, roughness: 0.14, clearcoat: 1.0 },
  { name: 'silver', color: '#94A3B8', metalness: 0.92, roughness: 0.13, clearcoat: 1.0 },
  { name: 'azure', color: '#2563EB', metalness: 0.36, roughness: 0.14, clearcoat: 1.0 },
  { name: 'pearl', color: '#F8FAFC', metalness: 0.22, roughness: 0.12, clearcoat: 1.0 },
  { name: 'emerald', color: '#0F766E', metalness: 0.36, roughness: 0.14, clearcoat: 1.0 },
]

/* Multi-layered jewel firework palettes crystal clear against bright white */
const FIREWORK_PALETTES = [
  ['#1D4ED8', '#C9A227', '#0C2340'],
  ['#D97706', '#E5C65C', '#1D4ED8'],
  ['#0F766E', '#2563EB', '#C9A227'],
  ['#1E40AF', '#60A5FA', '#C9A227'],
  ['#B45309', '#F59E0B', '#0C2340'],
]

const CONFETTI_COLORS = ['#1D4ED8', '#C9A227', '#0C2340', '#3B82F6', '#E5C65C', '#0F766E']

function createCrispDotTexture() {
  const size = 64
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')

  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  gradient.addColorStop(0, 'rgba(255, 255, 255, 1)')
  gradient.addColorStop(0.55, 'rgba(255, 255, 255, 0.92)')
  gradient.addColorStop(0.85, 'rgba(255, 255, 255, 0.32)')
  gradient.addColorStop(1, 'rgba(255, 255, 255, 0)')

  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, size, size)

  const texture = new THREE.CanvasTexture(canvas)
  texture.needsUpdate = true
  return texture
}

/* Elegant floating metallic gold halo rings drifting softly behind the bouquet */
function GoldenHalos({ stage, reducedMotion }) {
  const groupRef = useRef(null)

  useFrame((state, delta) => {
    if (!groupRef.current || reducedMotion) return
    const t = state.clock.elapsedTime
    const dt = Math.min(delta, 0.05)
    groupRef.current.rotation.z = Math.sin(t * 0.25) * 0.08
    groupRef.current.rotation.y += dt * 0.14
    const targetScale = stage === 'intro' ? 1.0 : 1.35
    groupRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), dt * 2.2)
  })

  return (
    <group ref={groupRef} position={[0, 1.0, -3.4]}>
      <mesh rotation={[0.45, 0.25, 0]}>
        <torusGeometry args={[2.75, 0.022, 12, 96]} />
        <meshStandardMaterial color="#C9A227" metalness={0.92} roughness={0.18} transparent opacity={0.48} />
      </mesh>
      <mesh rotation={[-0.38, 0.52, 0.2]}>
        <torusGeometry args={[3.35, 0.014, 12, 96]} />
        <meshStandardMaterial color="#1D4ED8" metalness={0.7} roughness={0.22} transparent opacity={0.32} />
      </mesh>
    </group>
  )
}

/* Subtle shimmering gold sparkles floating gently across the bright backdrop */
function AmbientGoldSparkles({ count = 110, dotTexture, reducedMotion }) {
  const pointsRef = useRef(null)

  const { positions, speeds, phases } = useMemo(() => {
    const pos = new Float32Array(count * 3)
    const spd = new Float32Array(count)
    const phs = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 20
      pos[i * 3 + 1] = (Math.random() - 0.5) * 14
      pos[i * 3 + 2] = -1.5 - Math.random() * 9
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
      arr[i * 3] += Math.sin(t * 0.6 + phases[i]) * dt * 0.08
      if (arr[i * 3 + 1] > 7.5) {
        arr[i * 3 + 1] = -7.5
      }
    }
    pointsRef.current.geometry.attributes.position.needsUpdate = true
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" array={positions} count={count} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial
        map={dotTexture}
        color="#C9A227"
        size={0.16}
        transparent
        opacity={0.62}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  )
}

/* Individual clickable glossy 3D balloon */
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
        velRef.current.set(data.driftX * 1.4, data.launchSpeed, data.driftZ * 0.5)
        wobbleRef.current = 0.85 + Math.random() * 0.5
      }
    }
  }, [stage, data])

  useFrame((state, delta) => {
    if (!groupRef.current) return
    const dt = Math.min(delta, 0.05)
    const t = state.clock.elapsedTime
    const p = posRef.current

    if (stage === 'intro') {
      const bob = reducedMotion ? 0 : Math.sin(t * data.bobSpeed + data.phase) * 0.24
      const swayX = reducedMotion ? 0 : Math.cos(t * data.swaySpeed + data.phase) * 0.12
      p.x = THREE.MathUtils.lerp(p.x, data.x + swayX, dt * 2.8)
      p.y = THREE.MathUtils.lerp(p.y, data.y + bob, dt * 2.8)
      p.z = data.z

      const targetRotZ = reducedMotion
        ? 0
        : Math.sin(t * data.swaySpeed + data.phase) * 0.1 +
          wobbleRef.current * Math.sin(t * 14) * 0.22
      groupRef.current.rotation.z = THREE.MathUtils.lerp(groupRef.current.rotation.z, targetRotZ, dt * 6)
      groupRef.current.rotation.x = Math.cos(t * 0.6 + data.phase) * 0.06
      groupRef.current.rotation.y += dt * data.spinSpeed * (reducedMotion ? 0.1 : 1)
      wobbleRef.current = Math.max(0, wobbleRef.current - dt * 1.2)
    } else {
      const targetVy = data.isWave ? data.launchSpeed * 0.94 : data.launchSpeed * 1.24
      velRef.current.y = THREE.MathUtils.lerp(velRef.current.y, targetVy, dt * 1.7)
      const swayForce = Math.sin(t * data.swaySpeed * 2.1 + data.phase) * 0.46
      p.x += (velRef.current.x + swayForce) * dt
      p.y += velRef.current.y * dt
      p.z += velRef.current.z * dt

      groupRef.current.rotation.z =
        Math.sin(t * 2.1 + data.phase) * 0.17 +
        velRef.current.x * -0.05 +
        wobbleRef.current * Math.sin(t * 15) * 0.2
      groupRef.current.rotation.x = Math.cos(t * 1.4 + data.phase) * 0.08
      groupRef.current.rotation.y += dt * (data.spinSpeed * 2.2)
      wobbleRef.current = Math.max(0, wobbleRef.current - dt * 0.9)

      if (data.isWave && p.y > 9.5) {
        p.y = -8.5 - Math.random() * 3.8
        p.x = data.x + (Math.random() - 0.5) * 2.6
      }
    }

    popScaleBoostRef.current = Math.max(0, popScaleBoostRef.current - dt * 3.5)
    const hoverBoost = hoverRef.current && stage === 'intro' ? 1.08 : 1.0
    scaleRef.current = THREE.MathUtils.lerp(
      scaleRef.current,
      data.scale * hoverBoost + popScaleBoostRef.current * 0.16,
      dt * 8
    )

    groupRef.current.position.copy(p)
    groupRef.current.scale.setScalar(scaleRef.current)
  })

  const handlePointerDown = (e) => {
    e.stopPropagation()
    wobbleRef.current = 1.5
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
      <mesh geometry={geometry}>
        <meshPhysicalMaterial
          color={preset.color}
          metalness={preset.metalness}
          roughness={preset.roughness}
          clearcoat={preset.clearcoat}
          clearcoatRoughness={0.06}
          reflectivity={1}
          envMapIntensity={1.55}
        />
      </mesh>
      <mesh position={[0, -0.78, 0]}>
        <torusGeometry args={[0.09, 0.024, 8, 18]} />
        <meshStandardMaterial color="#C9A227" metalness={0.94} roughness={0.2} />
      </mesh>
      <mesh geometry={stringGeometry}>
        <meshStandardMaterial
          color={data.colorIndex % 2 === 0 ? '#94A3B8' : '#C9A227'}
          metalness={0.65}
          roughness={0.32}
          transparent
          opacity={0.82}
        />
      </mesh>
    </group>
  )
}

/* Viewport-responsive 3D balloon bouquet — looks PERFECT on narrow phones AND wide desktops! */
function BalloonCluster({ stage, onBalloonClick, isMobile, reducedMotion }) {
  const { viewport } = useThree()
  const geometry = useMemo(() => createBalloonGeometry(isMobile ? 24 : 38), [isMobile])
  const stringGeometry = useMemo(() => createBalloonStringGeometry(2.3), [])

  useEffect(() => {
    return () => {
      geometry.dispose()
      stringGeometry.dispose()
    }
  }, [geometry, stringGeometry])

  // Normalized coordinates [-1..1] mapped cleanly into the live viewport width/height
  const balloons = useMemo(() => {
    const halfW = Math.min(viewport.width * 0.44, 5.8)
    const halfH = Math.min(viewport.height * 0.44, 3.8)
    const baseScale = isMobile
      ? Math.max(0.62, Math.min(0.88, viewport.width / 6.2))
      : Math.max(0.85, Math.min(1.08, viewport.width / 12.2))

    const normalizedHero = [
      { nx: -0.76, ny: 0.48, z: -1.1, s: 1.0, c: 0 },
      { nx: -0.44, ny: 0.16, z: -0.2, s: 0.96, c: 1 },
      { nx: -0.14, ny: 0.56, z: -0.7, s: 1.05, c: 2 },
      { nx: 0.18, ny: 0.28, z: -0.1, s: 1.0, c: 3 },
      { nx: 0.48, ny: 0.54, z: -0.8, s: 1.02, c: 0 },
      { nx: 0.78, ny: 0.24, z: -1.2, s: 0.94, c: 1 },
      { nx: -0.58, ny: -0.16, z: -1.8, s: 0.86, c: 5 },
      { nx: 0.0, ny: -0.02, z: -1.5, s: 0.92, c: 6 },
      { nx: 0.58, ny: -0.14, z: -1.7, s: 0.88, c: 7 },
      { nx: -0.32, ny: 0.72, z: -2.2, s: 0.8, c: 4 },
      { nx: 0.34, ny: 0.74, z: -2.3, s: 0.8, c: 5 },
      { nx: 0.0, ny: 0.84, z: -2.6, s: 0.74, c: 1 },
    ]

    const list = normalizedHero.map((spec, idx) => ({
      id: `hero-${idx}`,
      x: spec.nx * halfW,
      y: spec.ny * halfH + (isMobile ? 0.55 : 0.2),
      z: spec.z,
      scale: spec.s * baseScale,
      colorIndex: spec.c,
      bobSpeed: 0.75 + Math.random() * 0.45,
      swaySpeed: 0.5 + Math.random() * 0.35,
      spinSpeed: (Math.random() - 0.5) * 0.24,
      phase: Math.random() * Math.PI * 2,
      driftX: (Math.random() - 0.5) * 0.65,
      driftZ: (Math.random() - 0.5) * 0.2,
      launchSpeed: 2.3 + Math.random() * 2.1,
      isWave: false,
    }))

    const waveCount = isMobile ? 14 : 24
    for (let i = 0; i < waveCount; i++) {
      list.push({
        id: `wave-${i}`,
        x: (Math.random() - 0.5) * 2 * halfW * 1.12,
        y: -7.2 - i * 0.52 - Math.random() * 1.2,
        z: -1.2 - Math.random() * 4.5,
        scale: (0.62 + Math.random() * 0.42) * baseScale,
        colorIndex: i % BALLOON_PALETTE.length,
        bobSpeed: 0.8 + Math.random() * 0.45,
        swaySpeed: 0.55 + Math.random() * 0.4,
        spinSpeed: (Math.random() - 0.5) * 0.3,
        phase: Math.random() * Math.PI * 2,
        driftX: (Math.random() - 0.5) * 0.8,
        driftZ: (Math.random() - 0.5) * 0.2,
        launchSpeed: 2.2 + Math.random() * 2.1,
        isWave: true,
      })
    }

    return list
  }, [viewport.width, viewport.height, isMobile])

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

/* Vivid particle burst on balloon click / launch */
function BurstParticles({ bursts, dotTexture }) {
  const maxParticles = 460
  const pointsRef = useRef(null)
  const poolRef = useRef([])
  const cursorRef = useRef(0)

  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(maxParticles * 3)
    const col = new Float32Array(maxParticles * 3)
    for (let i = 0; i < maxParticles; i++) pos[i * 3 + 1] = -999
    poolRef.current = Array.from({ length: maxParticles }, () => ({
      active: false,
      x: 0, y: -999, z: 0, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 1, r: 0.8, g: 0.6, b: 0.15,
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
    const count = latest.count || 90
    const palette = [
      new THREE.Color('#C9A227'),
      new THREE.Color('#1D4ED8'),
      new THREE.Color('#0C2340'),
      new THREE.Color('#E5C65C'),
      new THREE.Color(latest.color || '#2563EB'),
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
      p.x = bx; p.y = by; p.z = bz
      p.vx = Math.sin(phi) * Math.cos(theta) * speed
      p.vy = Math.sin(phi) * Math.sin(theta) * speed + 0.9
      p.vz = Math.cos(phi) * speed * 0.6
      p.life = 0
      p.maxLife = 0.85 + Math.random() * 0.95
      p.r = c.r; p.g = c.g; p.b = c.b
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
      p.vy -= 4.2 * dt
      p.vx *= 0.985; p.vz *= 0.985
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt
      posArr[i * 3] = p.x; posArr[i * 3 + 1] = p.y; posArr[i * 3 + 2] = p.z
      colArr[i * 3] = p.r; colArr[i * 3 + 1] = p.g; colArr[i * 3 + 2] = p.b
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
      <pointsMaterial map={dotTexture} vertexColors size={0.24} transparent opacity={0.94} depthWrite={false} sizeAttenuation />
    </points>
  )
}

/* Vivid jewel-toned multi-layer 3D fireworks */
function FireworksSystem({
  stage,
  dotTexture,
  isMobile,
  reducedMotion,
  onLaunchSound,
  onExplodeSound,
}) {
  const { viewport } = useThree()
  const maxSparkles = isMobile ? 800 : 1600
  const maxRockets = 10
  const pointsRef = useRef(null)
  const rocketPointsRef = useRef(null)

  const stateRef = useRef({
    rockets: [],
    sparks: [],
    sparkCursor: 0,
    spawnTimer: 0.14,
  })

  const { sparkPositions, sparkColors, rocketPositions, rocketColors } = useMemo(() => {
    const sp = new Float32Array(maxSparkles * 3)
    const sc = new Float32Array(maxSparkles * 3)
    for (let i = 0; i < maxSparkles; i++) sp[i * 3 + 1] = -999

    const rp = new Float32Array(maxRockets * 3)
    const rc = new Float32Array(maxRockets * 3)
    for (let i = 0; i < maxRockets; i++) rp[i * 3 + 1] = -999

    stateRef.current.sparks = Array.from({ length: maxSparkles }, () => ({
      active: false, x: 0, y: -999, z: 0, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 1.5, r: 0.1, g: 0.3, b: 0.85,
    }))
    stateRef.current.rockets = Array.from({ length: maxRockets }, () => ({
      active: false, x: 0, y: -999, z: 0, vx: 0, vy: 0, targetY: 3, paletteIndex: 0, trailTimer: 0,
    }))

    return { sparkPositions: sp, sparkColors: sc, rocketPositions: rp, rocketColors: rc }
  }, [maxSparkles])

  const spawnSpark = (x, y, z, vx, vy, vz, color, maxLife) => {
    const s = stateRef.current
    const idx = s.sparkCursor % maxSparkles
    s.sparkCursor++
    const sp = s.sparks[idx]
    sp.active = true
    sp.x = x; sp.y = y; sp.z = z
    sp.vx = vx; sp.vy = vy; sp.vz = vz
    sp.life = 0; sp.maxLife = maxLife
    sp.r = color.r; sp.g = color.g; sp.b = color.b
  }

  const detonate = (rocket) => {
    const paletteHex = FIREWORK_PALETTES[rocket.paletteIndex]
    const palette = paletteHex.map((hex) => new THREE.Color(hex))
    const count = isMobile ? 72 : 120
    const isRing = Math.random() > 0.58

    for (let i = 0; i < count; i++) {
      let vx, vy, vz
      if (isRing) {
        const angle = (i / count) * Math.PI * 2
        const speed = 3.0 + Math.random() * 1.4
        vx = Math.cos(angle) * speed
        vy = Math.sin(angle) * speed * 0.85
        vz = (Math.random() - 0.5) * 0.8
      } else {
        const theta = Math.random() * Math.PI * 2
        const phi = Math.acos(2 * Math.random() - 1)
        const speed = 1.4 + Math.pow(Math.random(), 0.45) * 4.4
        vx = Math.sin(phi) * Math.cos(theta) * speed
        vy = Math.sin(phi) * Math.sin(theta) * speed
        vz = Math.cos(phi) * speed * 0.75
      }
      const c = palette[i % palette.length]
      spawnSpark(rocket.x, rocket.y, rocket.z, vx, vy, vz, c, 1.25 + Math.random() * 0.9)
    }

    if (onExplodeSound) onExplodeSound(0.7 + Math.random() * 0.45)
  }

  const launchRocket = () => {
    const s = stateRef.current
    const slot = s.rockets.find((r) => !r.active)
    if (!slot) return

    const xLimit = Math.min(viewport.width * 0.38, 5.4)
    slot.active = true
    slot.x = (Math.random() - 0.5) * 2 * xLimit
    slot.y = -5.5
    slot.z = -2.8 - Math.random() * 3.0
    slot.vx = (Math.random() - 0.5) * 0.55
    slot.vy = 7.4 + Math.random() * 3.0
    slot.targetY = 1.1 + Math.random() * Math.min(viewport.height * 0.32, 3.0)
    slot.paletteIndex = Math.floor(Math.random() * FIREWORK_PALETTES.length)
    slot.trailTimer = 0

    if (onLaunchSound) onLaunchSound()
  }

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    const s = stateRef.current
    const active = stage === 'celebrating' || stage === 'reveal'

    if (active && !reducedMotion) {
      s.spawnTimer -= dt
      if (s.spawnTimer <= 0) {
        launchRocket()
        if (stage === 'celebrating' && Math.random() > 0.45) launchRocket()
        s.spawnTimer = stage === 'celebrating' ? 0.48 + Math.random() * 0.5 : 1.15 + Math.random() * 1.0
      }
    }

    if (rocketPointsRef.current) {
      const rp = rocketPointsRef.current.geometry.attributes.position.array
      const rc = rocketPointsRef.current.geometry.attributes.color.array
      const trailGold = new THREE.Color('#C9A227')

      for (let i = 0; i < maxRockets; i++) {
        const r = s.rockets[i]
        if (!r.active) {
          rp[i * 3 + 1] = -999
          continue
        }
        r.x += r.vx * dt; r.y += r.vy * dt; r.vy -= 1.2 * dt
        r.trailTimer -= dt
        if (r.trailTimer <= 0) {
          r.trailTimer = 0.024
          spawnSpark(
            r.x + (Math.random() - 0.5) * 0.06,
            r.y - 0.08,
            r.z,
            (Math.random() - 0.5) * 0.3,
            -0.8 - Math.random() * 0.5,
            (Math.random() - 0.5) * 0.2,
            trailGold,
            0.32 + Math.random() * 0.2
          )
        }

        if (r.y >= r.targetY || r.vy <= 1.0) {
          r.active = false
          rp[i * 3 + 1] = -999
          detonate(r)
        } else {
          rp[i * 3] = r.x; rp[i * 3 + 1] = r.y; rp[i * 3 + 2] = r.z
          rc[i * 3] = 0.78; rc[i * 3 + 1] = 0.58; rc[i * 3 + 2] = 0.08
        }
      }
      rocketPointsRef.current.geometry.attributes.position.needsUpdate = true
      rocketPointsRef.current.geometry.attributes.color.needsUpdate = true
    }

    if (pointsRef.current) {
      const sp = pointsRef.current.geometry.attributes.position.array
      const sc = pointsRef.current.geometry.attributes.color.array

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
        p.vx *= 0.976; p.vy *= 0.976; p.vz *= 0.976
        p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt

        sp[i * 3] = p.x; sp[i * 3 + 1] = p.y; sp[i * 3 + 2] = p.z
        const fade = Math.pow(p.life / p.maxLife, 1.8)
        sc[i * 3] = THREE.MathUtils.lerp(p.r, 0.94, fade)
        sc[i * 3 + 1] = THREE.MathUtils.lerp(p.g, 0.96, fade)
        sc[i * 3 + 2] = THREE.MathUtils.lerp(p.b, 0.99, fade)
      }

      pointsRef.current.geometry.attributes.position.needsUpdate = true
      pointsRef.current.geometry.attributes.color.needsUpdate = true
    }
  })

  return (
    <group>
      <points ref={rocketPointsRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" array={rocketPositions} count={maxRockets} itemSize={3} />
          <bufferAttribute attach="attributes-color" array={rocketColors} count={maxRockets} itemSize={3} />
        </bufferGeometry>
        <pointsMaterial map={dotTexture} vertexColors size={0.32} transparent opacity={0.96} depthWrite={false} sizeAttenuation />
      </points>
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" array={sparkPositions} count={maxSparkles} itemSize={3} />
          <bufferAttribute attach="attributes-color" array={sparkColors} count={maxSparkles} itemSize={3} />
        </bufferGeometry>
        <pointsMaterial map={dotTexture} vertexColors size={0.23} transparent opacity={0.94} depthWrite={false} sizeAttenuation />
      </points>
    </group>
  )
}

/* Tumbling 3D metallic confetti ribbons */
function ConfettiSystem({ stage, isMobile, reducedMotion }) {
  const count = isMobile ? 100 : 180
  const meshRef = useRef(null)
  const dummy = useMemo(() => new THREE.Object3D(), [])

  const pieces = useMemo(() => {
    return Array.from({ length: count }, (_, i) => ({
      x: (Math.random() - 0.5) * 16,
      y: 6.5 + Math.random() * 12,
      z: -0.8 - Math.random() * 6,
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
    pieces.forEach((p, i) => meshRef.current.setColorAt(i, p.color))
    if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true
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
        p.y = 8.2 + Math.random() * 3.0
        p.x = (Math.random() - 0.5) * 16
      }
      dummy.position.set(p.x + Math.sin(t * p.swayFreq + p.phase) * p.swayAmp, p.y, p.z)
      dummy.rotation.set(t * p.rotSpeedX + p.phase, t * p.rotSpeedY + p.phase, t * p.rotSpeedZ)
      dummy.scale.set(p.scaleX, p.scaleY, 1)
      dummy.updateMatrix()
      meshRef.current.setMatrixAt(i, dummy.matrix)
    }
    meshRef.current.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={meshRef} args={[null, null, count]} visible={false}>
      <planeGeometry args={[1, 1]} />
      <meshStandardMaterial metalness={0.78} roughness={0.22} side={THREE.DoubleSide} />
    </instancedMesh>
  )
}

function ResponsiveCamera() {
  const { camera, size } = useThree()
  useEffect(() => {
    const aspect = size.width / Math.max(size.height, 1)
    if (aspect < 0.72) {
      camera.fov = 52
      camera.position.set(0, 0.35, 10.6)
    } else if (aspect < 1.1) {
      camera.fov = 48
      camera.position.set(0, 0.25, 10.0)
    } else {
      camera.fov = 44
      camera.position.set(0, 0.2, 9.6)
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
  const dotTexture = useMemo(() => createCrispDotTexture(), [])

  useEffect(() => () => dotTexture.dispose(), [dotTexture])

  return (
    <>
      <ResponsiveCamera />

      <ambientLight intensity={0.82} color="#f8fafc" />
      <directionalLight position={[6, 10, 9]} intensity={2.25} color="#ffffff" />
      <directionalLight position={[-7, 5, 6]} intensity={1.15} color="#dbeafe" />
      <pointLight position={[0, -4, 5]} intensity={0.7} color="#fde68a" distance={16} />

      <Environment resolution={64} frames={1}>
        <Lightformer intensity={2.4} position={[5, 6, 4]} scale={[6, 3, 1]} color="#ffffff" />
        <Lightformer intensity={1.6} position={[-6, 3, 3]} scale={[5, 5, 1]} color="#93c5fd" />
        <Lightformer intensity={1.9} position={[0, 8, -2]} scale={[12, 2, 1]} color="#ffffff" />
        <Lightformer intensity={1.2} position={[0, -6, 3]} scale={[10, 2, 1]} color="#fde68a" />
      </Environment>

      <GoldenHalos stage={stage} reducedMotion={reducedMotion} />

      <AmbientGoldSparkles
        count={isMobile ? 55 : 110}
        dotTexture={dotTexture}
        reducedMotion={reducedMotion}
      />

      <BalloonCluster
        stage={stage}
        onBalloonClick={onBalloonClick}
        isMobile={isMobile}
        reducedMotion={reducedMotion}
      />

      <BurstParticles bursts={bursts} dotTexture={dotTexture} />

      <FireworksSystem
        stage={stage}
        dotTexture={dotTexture}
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
    <div className="mn-canvas-wrap">
      <Canvas
        dpr={[1, isMobile ? 1.5 : 2]}
        camera={{ position: [0, 0.2, 9.6], fov: 44, near: 0.1, far: 50 }}
        gl={{
          antialias: !isMobile,
          alpha: true,
          powerPreference: 'default',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.06,
        }}
        onCreated={handleCreated}
        style={{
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
    </div>
  )
}
