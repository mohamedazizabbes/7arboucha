import { useEffect, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { MathUtils } from 'three'
import type { Group, Mesh } from 'three'

/**
 * The Harboucha mascot in 3D: the two-tone capsule from the logo, with a face.
 * It floats, blinks, turns toward the pointer and moves its mouth while it speaks.
 * With prefers-reduced-motion it stays still; the mouth only shows open or closed.
 */
const R = 0.5 // capsule radius
const L = 1 // length of the straight part
const FOREST = '#2f5d46'
const MINT = '#b9dcc7'
const INK = '#17211b'
const TILT = (24 * Math.PI) / 180

function Half({ side, color }: { side: -1 | 1; color: string }) {
  return (
    <group>
      <mesh position={[(side * L) / 4, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[R, R, L / 2, 48, 1, true]} />
        <meshStandardMaterial color={color} roughness={0.35} />
      </mesh>
      <mesh position={[(side * L) / 2, 0, 0]} rotation={[0, 0, (-side * Math.PI) / 2]}>
        <sphereGeometry args={[R, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color={color} roughness={0.35} />
      </mesh>
    </group>
  )
}

function Pill({ speaking, look, still }: { speaking: boolean; look: { current: { x: number; y: number } }; still: boolean }) {
  const root = useRef<Group>(null)
  const eyes = useRef<Group>(null)
  const pupils = useRef<Group>(null)
  const mouth = useRef<Mesh>(null)
  const smile = useRef<Group>(null)
  const time = useRef(0)

  useFrame((_, delta) => {
    time.current += delta
    const t = time.current
    const g = root.current
    if (!g || !eyes.current || !pupils.current || !mouth.current || !smile.current) return
    if (!still) {
      g.position.y = Math.sin(t * 1.6) * 0.06
      g.rotation.y = MathUtils.damp(g.rotation.y, look.current.x * 0.4, 4, delta)
      g.rotation.x = MathUtils.damp(g.rotation.x, look.current.y * 0.25, 4, delta)
      pupils.current.position.x = MathUtils.damp(pupils.current.position.x, look.current.x * 0.035, 8, delta)
      pupils.current.position.y = MathUtils.damp(pupils.current.position.y, -look.current.y * 0.04, 8, delta)
      eyes.current.scale.y = t % 4 > 3.85 ? 0.1 : 1
    }
    const open = speaking ? (still ? 0.7 : 0.25 + 0.75 * Math.abs(Math.sin(t * 11)) * (0.6 + 0.4 * Math.sin(t * 3.7))) : 0
    mouth.current.scale.y = MathUtils.damp(mouth.current.scale.y, Math.max(open, 0.01), 25, delta)
    mouth.current.visible = speaking
    smile.current.visible = !speaking
  })

  return (
    <group ref={root}>
      <group rotation={[0, 0, TILT]}>
        <Half side={-1} color={FOREST} />
        <Half side={1} color={MINT} />
        <group ref={eyes} position={[0, 0.06, 0]}>
          {[-0.3, 0.3].map((x) => (
            <mesh key={x} position={[x, 0, R - 0.02]} scale={[1, 1.3, 0.45]}>
              <sphereGeometry args={[0.12, 24, 16]} />
              <meshStandardMaterial color="white" roughness={0.2} />
            </mesh>
          ))}
          <group ref={pupils}>
            {[-0.3, 0.3].map((x) => (
              <mesh key={x} position={[x, 0, R + 0.035]}>
                <sphereGeometry args={[0.055, 16, 12]} />
                <meshStandardMaterial color={INK} roughness={0.3} />
              </mesh>
            ))}
          </group>
        </group>
        <group ref={smile} position={[0, -0.2, R + 0.005]} rotation={[0, 0, Math.PI]}>
          <mesh>
            <torusGeometry args={[0.09, 0.035, 8, 24, Math.PI]} />
            <meshStandardMaterial color="white" />
          </mesh>
          <mesh position={[0, 0, 0.01]}>
            <torusGeometry args={[0.09, 0.016, 8, 24, Math.PI]} />
            <meshStandardMaterial color={INK} />
          </mesh>
        </group>
        <mesh ref={mouth} position={[0, -0.24, R + 0.012]} visible={false}>
          <circleGeometry args={[0.085, 24]} />
          <meshBasicMaterial color={INK} />
        </mesh>
      </group>
    </group>
  )
}

export default function TalkingPill({ speaking, size = 160 }: { speaking: boolean; size?: number }) {
  const box = useRef<HTMLDivElement>(null)
  const look = useRef({ x: 0, y: 0 })
  const still = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  useEffect(() => {
    if (still) return
    const onMove = (e: PointerEvent) => {
      const b = box.current?.getBoundingClientRect()
      if (!b) return
      look.current = {
        x: MathUtils.clamp((e.clientX - (b.left + b.width / 2)) / 300, -1, 1),
        y: MathUtils.clamp((e.clientY - (b.top + b.height / 2)) / 300, -1, 1),
      }
    }
    window.addEventListener('pointermove', onMove)
    return () => window.removeEventListener('pointermove', onMove)
  }, [still])

  return (
    <div ref={box} role="img" aria-label="Harboucha" style={{ width: size, height: size }}>
      <Canvas camera={{ position: [0, 0, 3.4], fov: 35 }} dpr={[1, 2]} gl={{ alpha: true, antialias: true }}>
        <ambientLight intensity={1.1} />
        <directionalLight position={[2, 3, 4]} intensity={1.8} />
        <directionalLight position={[-3, -1, 2]} intensity={0.4} />
        <Pill speaking={speaking} look={look} still={still} />
      </Canvas>
    </div>
  )
}
