import { useMemo, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { Color } from 'three'
import { ZONES } from '../data/mock'
import type { ZoneId } from '../data/mock'

/**
 * Stylised 3D mannequin built from primitives (no external model, no licence issue).
 * It faces the viewer (+z): the patient's right side is on the viewer's left (x < 0).
 * Subcutaneous insulin sites: front of belly, front of thighs, back of upper arms.
 */
const PATCHES: Record<ZoneId, { pos: [number, number, number]; rot: [number, number, number]; size: [number, number] }> = {
  bellyR: { pos: [-0.075, 1.0, 0.128], rot: [0, -0.25, 0], size: [0.11, 0.13] },
  bellyL: { pos: [0.075, 1.0, 0.128], rot: [0, 0.25, 0], size: [0.11, 0.13] },
  thighR: { pos: [-0.1, 0.66, 0.082], rot: [0, 0, 0], size: [0.075, 0.16] },
  thighL: { pos: [0.1, 0.66, 0.082], rot: [0, 0, 0], size: [0.075, 0.16] },
  armR: { pos: [-0.29, 1.22, -0.035], rot: [0, Math.PI, 0.28], size: [0.07, 0.15] },
  armL: { pos: [0.29, 1.22, -0.035], rot: [0, Math.PI, -0.28], size: [0.07, 0.15] },
}

const SKIN = '#eef2ef'
const EMPTY = new Color('#d7e0da')
const LOW = new Color('#f3c9c1')
const HIGH = new Color('#c2412d')

function heat(count: number, max: number) {
  if (count === 0) return EMPTY
  return LOW.clone().lerp(HIGH, max <= 1 ? 1 : (count - 1) / (max - 1))
}

function Limb({ pos, rot = [0, 0, 0], r, len }: { pos: [number, number, number]; rot?: [number, number, number]; r: number; len: number }) {
  return (
    <mesh position={pos} rotation={rot}>
      <capsuleGeometry args={[r, len, 8, 16]} />
      <meshStandardMaterial color={SKIN} roughness={0.75} />
    </mesh>
  )
}

function Mannequin() {
  return (
    <group>
      <mesh position={[0, 1.6, 0]}>
        <sphereGeometry args={[0.1, 32, 32]} />
        <meshStandardMaterial color={SKIN} roughness={0.75} />
      </mesh>
      <Limb pos={[0, 1.47, 0]} r={0.04} len={0.06} />
      {/* torso */}
      <mesh position={[0, 1.16, 0]} scale={[1.2, 1, 0.75]}>
        <capsuleGeometry args={[0.16, 0.3, 8, 24]} />
        <meshStandardMaterial color={SKIN} roughness={0.75} />
      </mesh>
      {/* pelvis */}
      <mesh position={[0, 0.88, 0]} scale={[1.15, 0.8, 0.8]}>
        <sphereGeometry args={[0.15, 32, 32]} />
        <meshStandardMaterial color={SKIN} roughness={0.75} />
      </mesh>
      {/* arms, slight A-pose */}
      <Limb pos={[-0.27, 1.22, 0]} rot={[0, 0, -0.28]} r={0.045} len={0.24} />
      <Limb pos={[0.27, 1.22, 0]} rot={[0, 0, 0.28]} r={0.045} len={0.24} />
      <Limb pos={[-0.34, 0.95, 0.01]} rot={[0, 0, -0.18]} r={0.038} len={0.24} />
      <Limb pos={[0.34, 0.95, 0.01]} rot={[0, 0, 0.18]} r={0.038} len={0.24} />
      {/* legs */}
      <Limb pos={[-0.1, 0.62, 0]} r={0.075} len={0.32} />
      <Limb pos={[0.1, 0.62, 0]} r={0.075} len={0.32} />
      <Limb pos={[-0.1, 0.22, 0]} r={0.055} len={0.34} />
      <Limb pos={[0.1, 0.22, 0]} r={0.055} len={0.34} />
    </group>
  )
}

function Patch({ id, color, selected, onSelect }: { id: ZoneId; color: Color; selected: boolean; onSelect: (z: ZoneId) => void }) {
  const p = PATCHES[id]
  return (
    <mesh
      position={p.pos}
      rotation={p.rot}
      onClick={(e) => {
        e.stopPropagation()
        onSelect(id)
      }}
      onPointerOver={() => (document.body.style.cursor = 'pointer')}
      onPointerOut={() => (document.body.style.cursor = '')}
    >
      <planeGeometry args={p.size} />
      <meshStandardMaterial
        color={color}
        emissive={selected ? '#2f5d46' : '#000000'}
        emissiveIntensity={selected ? 0.35 : 0}
        roughness={0.6}
        polygonOffset
        polygonOffsetFactor={-2}
      />
    </mesh>
  )
}

export default function Body3D({ counts }: { counts: Record<ZoneId, number> }) {
  const [selected, setSelected] = useState<ZoneId | null>(null)
  const max = Math.max(1, ...Object.values(counts))
  const colors = useMemo(
    () => Object.fromEntries(ZONES.map((z) => [z.id, heat(counts[z.id], max)])) as Record<ZoneId, Color>,
    [counts, max],
  )
  const total = Object.values(counts).reduce((a, b) => a + b, 0)

  return (
    <div className="grid gap-4 sm:grid-cols-[1fr_150px]">
      <div className="h-[340px] overflow-hidden rounded-2xl bg-page" aria-hidden>
        <Canvas camera={{ position: [0, 0.9, 3.1], fov: 32 }} dpr={[1, 2]}>
          <ambientLight intensity={0.7} />
          <directionalLight position={[2, 3, 3]} intensity={1.4} />
          <directionalLight position={[-2, 2, -3]} intensity={0.5} />
          <Mannequin />
          {ZONES.map((z) => (
            <Patch key={z.id} id={z.id} color={colors[z.id]} selected={selected === z.id} onSelect={setSelected} />
          ))}
          <OrbitControls
            target={[0, 0.88, 0]}
            enablePan={false}
            minDistance={1.4}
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
              className={`flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-left ${
                selected === z.id ? 'bg-mint font-semibold' : ''
              }`}
            >
              <span className="inline-flex items-center gap-2">
                <i className="inline-block h-3 w-3 rounded" style={{ background: `#${colors[z.id].getHexString()}` }} />
                {z.label}
              </span>
              <span>{counts[z.id]}</span>
            </button>
          </li>
        ))}
        <li className="mt-1 px-2.5 text-xs text-muted">{total} injections. Drag to turn the body.</li>
      </ul>
    </div>
  )
}
