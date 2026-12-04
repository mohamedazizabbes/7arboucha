import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import type { ThreeEvent } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { Color, MathUtils, Spherical, Vector3 } from 'three'
import { ZONES } from '../data/mock'
import type { ZoneId } from '../data/mock'
import { buildBody, ZONE_IDS } from './bodyMesh'
import { useTr } from '../dash-i18n'

/**
 * Doctor-side 3D injection heatmap. The body is generated in code (see bodyMesh.ts);
 * each zone is painted on the skin by how often the pen cap logged it there.
 */
const SKIN = new Color('#e4e9e5')
const EMPTY = new Color('#c9d6cd')
const LOW = new Color('#f3c9c1')
const HIGH = new Color('#c2412d')
const RING = new Color('#2f5d46')

function heat(count: number, max: number) {
  if (count === 0) return EMPTY
  return LOW.clone().lerp(HIGH, max <= 1 ? 1 : (count - 1) / (max - 1))
}

const TARGET = new Vector3(0, 0.88, 0)

/**
 * Turns the camera around the body to face the selected zone: front for belly and
 * thigh, back for the arms (sites are on the back of the upper arm). Frame-rate
 * independent easing with MathUtils.damp; a drag by the user cancels it; with
 * reduced motion it jumps straight there.
 */
function FaceZone({ zone }: { zone: ZoneId | null }) {
  const camera = useThree((s) => s.camera)
  const controls = useThree((s) => s.controls) as { update: () => void; addEventListener: (e: string, f: () => void) => void; removeEventListener: (e: string, f: () => void) => void } | null
  const goal = useRef<number | null>(null)
  const sph = useMemo(() => new Spherical(), [])
  const off = useMemo(() => new Vector3(), [])

  useEffect(() => {
    if (zone) goal.current = zone.startsWith('arm') ? Math.PI : 0
  }, [zone])

  useEffect(() => {
    if (!controls) return
    const cancel = () => (goal.current = null)
    controls.addEventListener('start', cancel)
    return () => controls.removeEventListener('start', cancel)
  }, [controls])

  useFrame((_, delta) => {
    if (goal.current === null) return
    sph.setFromVector3(off.copy(camera.position).sub(TARGET))
    // shortest way round
    const d = Math.atan2(Math.sin(goal.current - sph.theta), Math.cos(goal.current - sph.theta))
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (Math.abs(d) < 0.003 || reduce) {
      sph.theta += d
      goal.current = null
    } else {
      sph.theta = MathUtils.damp(sph.theta, sph.theta + d, 6, delta)
    }
    camera.position.copy(TARGET).add(off.setFromSpherical(sph))
    camera.lookAt(TARGET)
    controls?.update()
  })
  return null
}

// Built once per page load, shared by every patient.
let cached: ReturnType<typeof buildBody> | null = null
const getBody = () => (cached ??= buildBody())

export default function Body3D({ counts }: { counts: Record<ZoneId, number> }) {
  const tr = useTr()
  const [selected, setSelected] = useState<ZoneId | null>(null)
  const [mode, setMode] = useState<'surface' | 'points'>('surface')
  const body = getBody()
  const max = Math.max(1, ...Object.values(counts))
  const colors = useMemo(
    () => Object.fromEntries(ZONES.map((z) => [z.id, heat(counts[z.id], max)])) as Record<ZoneId, Color>,
    [counts, max],
  )
  const total = Object.values(counts).reduce((a, b) => a + b, 0)

  // Paint vertex colours: skin, blended toward each zone's heat colour, with a green rim on the selected zone.
  useEffect(() => {
    const attr = body.geometry.getAttribute('color')
    const arr = attr.array as Float32Array
    const c = new Color()
    for (let i = 0; i < attr.count; i++) {
      c.copy(SKIN)
      for (const id of ZONE_IDS) {
        const w = body.weights[id][i]
        if (!w) continue
        c.lerp(colors[id], w)
        if (id === selected && w > 0.05 && w < 0.7) c.lerp(RING, 0.85)
      }
      arr[i * 3] = c.r
      arr[i * 3 + 1] = c.g
      arr[i * 3 + 2] = c.b
    }
    attr.needsUpdate = true
  }, [body, colors, selected])

  const pick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    const i = e.face?.a
    if (i === undefined) return
    const hit = ZONE_IDS.find((id) => body.weights[id][i] > 0.3)
    setSelected(hit ?? null)
  }

  return (
    <div className="grid gap-4 sm:grid-cols-[1fr_150px]">
      <div className={`relative h-[360px] overflow-hidden rounded-2xl ${mode === 'points' ? 'bg-forest-deep' : 'bg-page'}`}>
        <div className="absolute right-2 top-2 z-10 flex rounded-full bg-white p-0.5 text-xs" role="group" aria-label="Body style">
          {(['surface', 'points'] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              aria-pressed={mode === m}
              className={`rounded-full px-2.5 py-1 capitalize ${mode === m ? 'bg-forest text-white' : 'text-muted'}`}
            >
              {tr(m)}
            </button>
          ))}
        </div>
        <Canvas camera={{ position: [0, 0.9, 3.1], fov: 32 }} dpr={[1, 2]} aria-hidden>
          <ambientLight intensity={0.55} />
          <directionalLight position={[2, 3, 3]} intensity={1.5} />
          <directionalLight position={[-2, 2, -3]} intensity={0.6} />
          <hemisphereLight args={['#ffffff', '#b9c8bd', 0.4]} />
          {mode === 'surface' ? (
            <mesh geometry={body.geometry} onClick={pick}>
              <meshStandardMaterial vertexColors roughness={0.65} metalness={0} />
            </mesh>
          ) : (
            <points geometry={body.geometry}>
              <pointsMaterial vertexColors size={0.007} sizeAttenuation />
            </points>
          )}
          <FaceZone zone={selected} />
          <OrbitControls
            makeDefault
            target={[0, 0.88, 0]}
            enablePan={false}
            minDistance={1.2}
            maxDistance={3.8}
            minPolarAngle={Math.PI / 4}
            maxPolarAngle={(3 * Math.PI) / 4}
          />
        </Canvas>
      </div>
      <ul className="flex flex-col gap-1.5 text-sm" aria-label="Injections per zone, last 14 days">
        {ZONES.map((z) => (
          <li key={z.id}>
            <button
              onClick={() => setSelected(z.id)}
              aria-pressed={selected === z.id}
              className={`flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-start ${
                selected === z.id ? 'bg-mint font-semibold' : ''
              }`}
            >
              <span className="inline-flex items-center gap-2">
                <i className="inline-block h-3 w-3 rounded" style={{ background: `#${colors[z.id].getHexString()}` }} />
                {tr(z.label)}
              </span>
              <span>{counts[z.id]}</span>
            </button>
          </li>
        ))}
        <li className="mt-1 px-2.5 text-xs text-muted">{tr('{n} injections logged by the pen cap. Drag to turn the body.', { n: total })}</li>
      </ul>
    </div>
  )
}
