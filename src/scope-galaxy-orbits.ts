/**
 * Orbit math of the "All" galaxy: every covered item gets a place on one of up to four tilted rings around the core.
 * Inner rings turn faster than outer ones, so the icons keep passing each other; the near half of a ring is drawn larger
 * and over the core, the far half smaller and behind it. Pure functions of the stage size and the elapsed time.
 */

export interface GalaxyOrbit {
  /** Ring radius as a share of the stage radii, 0..1. */
  reach: number
  /** Starting angle, radians. */
  phase: number
  /** Radians per second. */
  speed: number
}

export interface GalaxyPlacement {
  /** Offset from the stage center, px. */
  x: number
  y: number
  scale: number
  opacity: number
  /** True on the near half of the ring, which passes over the core. */
  near: boolean
}

/** Seconds the innermost ring needs for one turn. */
const INNER_PERIOD = 56
const INNERMOST_REACH = 0.44
/** How far the gap between neighbouring rings may breathe, px. */
const WOBBLE_PX = 5

function ringCount(total: number): number {
  if (total <= 8) {
    return 1
  }
  if (total <= 22) {
    return 2
  }
  return total <= 40 ? 3 : 4
}

export function galaxyOrbits(total: number): GalaxyOrbit[] {
  const rings = ringCount(total)
  const reaches = Array.from({ length: rings }, (_, ring) => (rings === 1 ? 0.7 : INNERMOST_REACH + ((1 - INNERMOST_REACH) * ring) / (rings - 1)))
  // Longer rings hold more. The outermost one takes what rounding leaves.
  const reachSum = reaches.reduce((sum, reach) => sum + reach, 0)
  const counts = reaches.map((reach) => Math.floor((total * reach) / reachSum))
  counts[rings - 1] += total - counts.reduce((sum, count) => sum + count, 0)

  return counts.flatMap((count, ring) => {
    const reach = reaches[ring]
    const speed = ((2 * Math.PI) / INNER_PERIOD) * (reaches[0] / reach) ** 1.5
    // Rings start turned against each other, so the items do not line up in spokes.
    return Array.from({ length: count }, (_, slot) => ({ reach, speed, phase: (2 * Math.PI * slot) / count + ring * 2.4 }))
  })
}

/** How much the tiles shrink so a small or full sky does not pile them up: 1 when each has about 100px square to itself. */
export function galaxyFit(width: number, height: number, total: number): number {
  return Math.min(1, Math.max(0.62, Math.sqrt((width * height) / Math.max(1, total)) / 100))
}

/** The radii the outermost ring may use: the stage minus room for a tile, never much flatter or taller than a disk. */
export function galaxyRadii(width: number, height: number, tile: number): { x: number; y: number } {
  const roomX = Math.max(0, width / 2 - tile * 0.75)
  const roomY = Math.max(0, height / 2 - tile * 0.75)
  return { x: Math.min(roomX, roomY * 1.9), y: Math.min(roomY, roomX * 1.35) }
}

export function galaxyPlacement(orbit: GalaxyOrbit, radii: { x: number; y: number }, seconds: number): GalaxyPlacement {
  const angle = orbit.phase + orbit.speed * seconds
  const breathe = WOBBLE_PX * Math.sin(seconds * 0.35 + orbit.phase * 3)
  const depth = (Math.sin(angle) + 1) / 2
  return {
    x: Math.cos(angle) * Math.max(0, radii.x * orbit.reach + breathe),
    y: Math.sin(angle) * Math.max(0, radii.y * orbit.reach + breathe),
    scale: 0.82 + 0.3 * depth,
    opacity: 0.66 + 0.34 * depth,
    near: depth >= 0.5,
  }
}
