import { BufferAttribute, BufferGeometry, MeshBasicMaterial } from 'three'
import { MarchingCubes } from 'three/examples/jsm/objects/MarchingCubes.js'
import type { ZoneId } from '../data/mock'

/**
 * A smooth human body generated in code: a signed distance field (SDF) made of
 * ellipsoids and tapered capsules, blended with smooth-min, then turned into a
 * triangle mesh with three.js's marching-cubes addon. No downloaded model.
 *
 * Units are metres. The body stands on y = 0, faces +z, and the patient's
 * right side is at x < 0 (viewer's left when facing them).
 */

type V3 = [number, number, number]

function smin(a: number, b: number, k: number) {
  const h = Math.max(k - Math.abs(a - b), 0) / k
  return Math.min(a, b) - h * h * k * 0.25
}

function ellipsoid(px: number, py: number, pz: number, c: V3, r: V3) {
  const x = px - c[0], y = py - c[1], z = pz - c[2]
  const k0 = Math.hypot(x / r[0], y / r[1], z / r[2])
  const k1 = Math.hypot(x / (r[0] * r[0]), y / (r[1] * r[1]), z / (r[2] * r[2]))
  return k1 === 0 ? -Math.min(...r) : (k0 * (k0 - 1)) / k1
}

/** Capsule whose radius goes from ra at a to rb at b. */
function taper(px: number, py: number, pz: number, a: V3, b: V3, ra: number, rb: number) {
  const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2]
  const qx = px - a[0], qy = py - a[1], qz = pz - a[2]
  const t = Math.min(1, Math.max(0, (qx * bx + qy * by + qz * bz) / (bx * bx + by * by + bz * bz)))
  return Math.hypot(qx - bx * t, qy - by * t, qz - bz * t) - (ra + (rb - ra) * t)
}

function side(px: number, py: number, pz: number, s: 1 | -1) {
  const x = px * s // mirror so one description covers both sides
  const arm = smin(
    taper(x, py, pz, [0.2, 1.36, -0.01], [0.255, 1.1, -0.01], 0.048, 0.04),
    taper(x, py, pz, [0.255, 1.1, -0.01], [0.29, 0.86, 0.015], 0.037, 0.028),
    0.02,
  )
  const hand = ellipsoid(x, py, pz, [0.3, 0.79, 0.02], [0.026, 0.06, 0.04])
  const leg = smin(
    smin(
      taper(x, py, pz, [0.095, 0.86, 0], [0.095, 0.5, 0.005], 0.085, 0.055),
      taper(x, py, pz, [0.095, 0.5, 0.005], [0.09, 0.09, -0.01], 0.052, 0.034),
      0.03,
    ),
    ellipsoid(x, py, pz, [0.095, 0.36, -0.02], [0.045, 0.09, 0.045]),
    0.03,
  )
  const foot = ellipsoid(x, py, pz, [0.09, 0.035, 0.035], [0.038, 0.035, 0.105])
  const breast = ellipsoid(x, py, pz, [0.065, 1.22, 0.07], [0.06, 0.055, 0.05])
  const buttock = ellipsoid(x, py, pz, [0.07, 0.88, -0.06], [0.08, 0.09, 0.07])
  return { arm: smin(arm, hand, 0.02), leg: smin(leg, foot, 0.025), soft: Math.min(breast, buttock) }
}

export function bodySdf(px: number, py: number, pz: number) {
  let torso = ellipsoid(px, py, pz, [0, 1.27, 0], [0.155, 0.15, 0.1])
  torso = smin(torso, ellipsoid(px, py, pz, [0, 1.07, 0.01], [0.145, 0.13, 0.11]), 0.06)
  torso = smin(torso, ellipsoid(px, py, pz, [0, 1.0, 0.04], [0.12, 0.1, 0.085]), 0.05)
  torso = smin(torso, ellipsoid(px, py, pz, [0, 0.9, -0.005], [0.175, 0.11, 0.115]), 0.06)
  torso = smin(torso, taper(px, py, pz, [-0.17, 1.36, -0.01], [0.17, 1.36, -0.01], 0.055, 0.055), 0.05)
  const head = smin(
    ellipsoid(px, py, pz, [0, 1.6, 0.01], [0.074, 0.098, 0.088]),
    taper(px, py, pz, [0, 1.44, -0.005], [0, 1.53, 0], 0.05, 0.045),
    0.03,
  )
  torso = smin(torso, head, 0.04)
  const r = side(px, py, pz, -1)
  const l = side(px, py, pz, 1)
  torso = smin(torso, Math.min(r.soft, l.soft), 0.035)
  torso = smin(torso, Math.min(r.leg, l.leg), 0.04)
  return smin(torso, Math.min(r.arm, l.arm), 0.025)
}

const RES = 128
const HALF = 0.95 // the marching-cubes cube spans [-1, 1]; scale it to 1.9 m
const CY = 0.86 // and centre it on the body

/** Injection zones as ellipses on the skin, with the side of the body they sit on. */
const ZONE_SHAPES: Record<ZoneId, { c: [number, number]; r: [number, number]; front: boolean }> = {
  bellyR: { c: [-0.075, 1.0], r: [0.055, 0.07], front: true },
  bellyL: { c: [0.075, 1.0], r: [0.055, 0.07], front: true },
  thighR: { c: [-0.1, 0.68], r: [0.05, 0.1], front: true },
  thighL: { c: [0.1, 0.68], r: [0.05, 0.1], front: true },
  armR: { c: [-0.235, 1.23], r: [0.04, 0.075], front: false },
  armL: { c: [0.235, 1.23], r: [0.04, 0.075], front: false },
}

export const ZONE_IDS = Object.keys(ZONE_SHAPES) as ZoneId[]

export interface BodyMesh {
  geometry: BufferGeometry
  /** Per zone, a 0..1 weight per vertex: 1 inside the zone, fading at its edge. */
  weights: Record<ZoneId, Float32Array>
}

export function buildBody(): BodyMesh {
  const mc = new MarchingCubes(RES, new MeshBasicMaterial(), false, false, 150000)
  const iso = mc.isolation
  const f = mc.field
  for (let z = 0; z < RES; z++) {
    const wz = ((z - RES / 2) / (RES / 2)) * HALF
    for (let y = 0; y < RES; y++) {
      const wy = CY + ((y - RES / 2) / (RES / 2)) * HALF
      for (let x = 0; x < RES; x++) {
        const wx = ((x - RES / 2) / (RES / 2)) * HALF
        const i = z * RES * RES + y * RES + x
        // Skip cells far outside the body's bounding box: they stay "outside".
        if (Math.abs(wx) > 0.42 || Math.abs(wz) > 0.22 || wy < -0.05 || wy > 1.75) {
          f[i] = 0
          continue
        }
        f[i] = iso - bodySdf(wx, wy, wz) * 2000
      }
    }
  }
  mc.update()

  const n = mc.count
  const pos = new Float32Array(n * 3)
  const nor = mc.normalArray.slice(0, n * 3)
  for (let i = 0; i < n; i++) {
    pos[i * 3] = mc.positionArray[i * 3] * HALF
    pos[i * 3 + 1] = CY + mc.positionArray[i * 3 + 1] * HALF
    pos[i * 3 + 2] = mc.positionArray[i * 3 + 2] * HALF
  }
  mc.geometry.dispose()

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(pos, 3))
  geometry.setAttribute('normal', new BufferAttribute(nor, 3))
  geometry.setAttribute('color', new BufferAttribute(new Float32Array(n * 3), 3))
  geometry.computeBoundingSphere()

  const weights = {} as Record<ZoneId, Float32Array>
  for (const id of ZONE_IDS) {
    const s = ZONE_SHAPES[id]
    const w = new Float32Array(n)
    for (let i = 0; i < n; i++) {
      const x = pos[i * 3], y = pos[i * 3 + 1], nz = nor[i * 3 + 2]
      if (s.front ? nz < 0.25 : nz > -0.2) continue
      const d = Math.hypot((x - s.c[0]) / s.r[0], (y - s.c[1]) / s.r[1])
      w[i] = d >= 1 ? 0 : d < 0.75 ? 1 : 1 - (d - 0.75) / 0.25
    }
    weights[id] = w
  }
  return { geometry, weights }
}
