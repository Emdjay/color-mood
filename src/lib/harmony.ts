import { type OklchColor, normHue } from './color'

export interface HarmonyScore {
  overall: number          // 0–100
  hueDistribution: number  // 0–100: how evenly spread are hues?
  lightnessSpread: number  // 0–100: enough contrast in lightness?
  chromaBalance: number    // 0–100: chroma variation is appropriate?
  label: string            // "Excellent" | "Good" | "Fair" | "Weak"
}

/**
 * Score hue distribution: how evenly spread are the hues around the wheel?
 * Monochromatic palettes get a bonus for intentional clustering.
 */
function scoreHueDistribution(colors: OklchColor[]): number {
  if (colors.length < 2) return 100

  // Get sorted hue differences
  const hues = colors.map((c) => normHue(c.h)).sort((a, b) => a - b)
  const gaps: number[] = []

  for (let i = 1; i < hues.length; i++) {
    gaps.push(hues[i] - hues[i - 1])
  }
  // Wrap-around gap
  gaps.push(360 - hues[hues.length - 1] + hues[0])

  // Check if monochromatic (all hues within 30°)
  const maxGap = Math.max(...gaps)
  const totalSpread = 360 - maxGap
  if (totalSpread < 30) {
    // Monochromatic: score based on tight clustering (intentional)
    return 80 + (1 - totalSpread / 30) * 20
  }

  // For multi-hue palettes: score evenness of distribution
  const idealGap = 360 / gaps.length
  const deviations = gaps.map((g) => Math.abs(g - idealGap) / idealGap)
  const avgDeviation = deviations.reduce((a, b) => a + b, 0) / deviations.length

  // Lower deviation = higher score
  return Math.round(Math.max(0, 100 - avgDeviation * 100))
}

/**
 * Score lightness spread: do the colors cover enough of the lightness range?
 */
function scoreLightnessSpread(colors: OklchColor[]): number {
  const lightnesses = colors.map((c) => c.l)
  const min = Math.min(...lightnesses)
  const max = Math.max(...lightnesses)
  const range = max - min // 0 to ~1

  // Ideal range is 0.35-0.7 for most palettes
  if (range >= 0.5) return 100
  if (range >= 0.35) return 80 + ((range - 0.35) / 0.15) * 20
  if (range >= 0.15) return 40 + ((range - 0.15) / 0.2) * 40

  // Very narrow range = poor contrast
  return Math.round((range / 0.15) * 40)
}

/**
 * Score chroma balance: is there variety without extremes?
 */
function scoreChromaBalance(colors: OklchColor[]): number {
  const chromas = colors.map((c) => c.c)
  const avg = chromas.reduce((a, b) => a + b, 0) / chromas.length
  const min = Math.min(...chromas)
  const max = Math.max(...chromas)
  const range = max - min

  // Good: some variation (not all the same chroma)
  let score = 60

  // Bonus for having some chroma variation
  if (range > 0.02) score += 15
  if (range > 0.05) score += 10

  // Bonus for reasonable average chroma (not too dull, not too vivid)
  if (avg > 0.04 && avg < 0.25) score += 15
  else if (avg >= 0.02) score += 8

  return Math.min(100, score)
}

function getLabel(score: number): string {
  if (score >= 85) return 'Excellent'
  if (score >= 65) return 'Good'
  if (score >= 45) return 'Fair'
  return 'Weak'
}

/**
 * Compute an overall harmony score for the palette.
 */
export function analyzeHarmony(colors: OklchColor[]): HarmonyScore {
  const hueDistribution = scoreHueDistribution(colors)
  const lightnessSpread = scoreLightnessSpread(colors)
  const chromaBalance = scoreChromaBalance(colors)

  // Weighted average: lightness spread matters most for usability
  const overall = Math.round(
    hueDistribution * 0.3 + lightnessSpread * 0.45 + chromaBalance * 0.25,
  )

  return {
    overall,
    hueDistribution,
    lightnessSpread,
    chromaBalance,
    label: getLabel(overall),
  }
}
