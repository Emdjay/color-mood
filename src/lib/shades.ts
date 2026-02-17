import { type OklchColor, clamp } from './color'

/**
 * Generate a 9-step shade/tint ramp for a given color.
 * Step 0 = lightest tint, step 8 = darkest shade.
 * The original color is placed at its natural position in the ramp.
 */
export function generateRamp(color: OklchColor, steps = 9): OklchColor[] {
  const ramp: OklchColor[] = []

  for (let i = 0; i < steps; i++) {
    // t goes from 0 (lightest) to 1 (darkest)
    const t = i / (steps - 1)

    // Lightness: 0.97 → 0.12  (full tint-to-shade range)
    const l = clamp(0.97 - t * 0.85, 0.05, 0.99)

    // Chroma: low at extremes, peaks around mid-tones
    // Bell curve centered at t≈0.45, scaled relative to original chroma
    const chromaPeak = Math.min(color.c * 1.15, 0.35)
    const chromaCurve = Math.sin(t * Math.PI) // 0 at edges, 1 at middle
    const c = clamp(chromaPeak * chromaCurve * 0.9 + color.c * 0.1, 0, 0.4)

    ramp.push({ l, c, h: color.h })
  }

  return ramp
}

/**
 * Find which ramp step the original color is closest to (by lightness).
 */
export function findClosestStep(color: OklchColor, ramp: OklchColor[]): number {
  let closest = 0
  let minDist = Infinity

  for (let i = 0; i < ramp.length; i++) {
    const dist = Math.abs(ramp[i].l - color.l)
    if (dist < minDist) {
      minDist = dist
      closest = i
    }
  }

  return closest
}
