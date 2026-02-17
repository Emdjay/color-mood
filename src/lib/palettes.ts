import { type OklchColor, clamp, normHue } from './color'

/* ─── Palette Types ─── */
export type PaletteType =
  | 'complementary'
  | 'analogous'
  | 'triadic'
  | 'split'
  | 'tetradic'
  | 'monochromatic'

export const PALETTE_TYPES: { id: PaletteType; label: string; short: string }[] = [
  { id: 'complementary', label: 'Complementary', short: 'Comp' },
  { id: 'analogous', label: 'Analogous', short: 'Ana' },
  { id: 'triadic', label: 'Triadic', short: 'Tri' },
  { id: 'split', label: 'Split Complement', short: 'Split' },
  { id: 'tetradic', label: 'Tetradic', short: 'Tet' },
  { id: 'monochromatic', label: 'Monochromatic', short: 'Mono' },
]

/* ─── Palette Styles ─── */
export type PaletteStyle = 'default' | 'pastel' | 'vivid' | 'muted'

export const PALETTE_STYLES: { id: PaletteStyle; label: string }[] = [
  { id: 'default', label: 'Default' },
  { id: 'pastel', label: 'Pastel' },
  { id: 'vivid', label: 'Vivid' },
  { id: 'muted', label: 'Muted' },
]

/*
 * Style transforms — applied AFTER palette generation.
 * Uses proportional remapping so relative spread is preserved.
 */
function applyStyle(colors: OklchColor[], style: PaletteStyle): OklchColor[] {
  if (style === 'default') return colors

  const ls = colors.map((c) => c.l)
  const minL = Math.min(...ls)
  const maxL = Math.max(...ls)
  const spanL = maxL - minL || 0.3

  function remap(l: number, targetMin: number, targetMax: number) {
    const t = (l - minL) / spanL
    return clamp(targetMin + t * (targetMax - targetMin), 0, 1)
  }

  return colors.map((c) => {
    switch (style) {
      case 'pastel':
        return {
          l: remap(c.l, 0.72, 0.92),
          c: clamp(c.c * 0.45 + 0.02, 0.03, 0.14),
          h: c.h,
        }
      case 'vivid':
        return {
          l: remap(c.l, 0.4, 0.72),
          c: clamp(c.c * 1.7 + 0.06, 0.12, 0.37),
          h: c.h,
        }
      case 'muted':
        return {
          l: remap(c.l, 0.35, 0.65),
          c: clamp(c.c * 0.3 + 0.015, 0.02, 0.09),
          h: c.h,
        }
      default:
        return c
    }
  })
}

/* ─── Palette generation algorithms ─── */
function makeColor(l: number, c: number, h: number): OklchColor {
  return { l: clamp(l, 0.05, 0.97), c: clamp(c, 0, 0.4), h: normHue(h) }
}

function complementary(base: OklchColor): OklchColor[] {
  const { l, c, h } = base
  return [
    base,
    makeColor(l + 0.05, c, h + 180),
    makeColor(l + 0.22, c * 0.55, h + 15),
    makeColor(l - 0.18, c * 0.8, h + 180),
    makeColor(l + 0.12, c * 0.4, h + 195),
  ]
}

function analogous(base: OklchColor): OklchColor[] {
  const { l, c, h } = base
  return [
    makeColor(l + 0.14, c * 0.65, h - 50),
    makeColor(l + 0.05, c * 0.85, h - 25),
    base,
    makeColor(l - 0.08, c * 0.85, h + 25),
    makeColor(l - 0.18, c * 0.65, h + 50),
  ]
}

function triadic(base: OklchColor): OklchColor[] {
  const { l, c, h } = base
  return [
    base,
    makeColor(l + 0.08, c * 0.85, h + 120),
    makeColor(l - 0.08, c * 0.85, h + 240),
    makeColor(l + 0.22, c * 0.4, h + 60),
    makeColor(l - 0.2, c * 0.6, h + 180),
  ]
}

function splitComplementary(base: OklchColor): OklchColor[] {
  const { l, c, h } = base
  return [
    base,
    makeColor(l + 0.06, c * 0.85, h + 150),
    makeColor(l - 0.06, c * 0.85, h + 210),
    makeColor(l + 0.2, c * 0.45, h + 30),
    makeColor(l - 0.18, c * 0.65, h + 180),
  ]
}

function tetradic(base: OklchColor): OklchColor[] {
  const { l, c, h } = base
  return [
    base,
    makeColor(l - 0.1, c * 0.85, h + 90),
    makeColor(l + 0.1, c * 0.8, h + 180),
    makeColor(l - 0.06, c * 0.85, h + 270),
    makeColor(l + 0.2, c * 0.4, h + 45),
  ]
}

function monochromatic(base: OklchColor): OklchColor[] {
  const { l, c, h } = base
  return [
    makeColor(l + 0.28, c * 0.25, h),
    makeColor(l + 0.14, c * 0.55, h),
    base,
    makeColor(l - 0.14, c * 0.85, h),
    makeColor(l - 0.28, c * 0.5, h),
  ]
}

const generators: Record<PaletteType, (b: OklchColor) => OklchColor[]> = {
  complementary,
  analogous,
  triadic,
  split: splitComplementary,
  tetradic,
  monochromatic,
}

/* ─── Which swatch index holds the exact base color ─── */
const BASE_INDEX: Record<PaletteType, number> = {
  complementary: 0,
  analogous: 2,
  triadic: 0,
  split: 0,
  tetradic: 0,
  monochromatic: 2,
}

/* ─── Public API ─── */
export function generatePalette(
  base: OklchColor,
  type: PaletteType,
  style: PaletteStyle,
): OklchColor[] {
  const raw = generators[type](base)
  const styled = applyStyle(raw, style)

  // In "default" style, place the exact base color (with _hex) so the user's
  // chosen color appears verbatim.  For other styles (pastel, vivid, muted)
  // the base is intentionally transformed along with the rest of the palette.
  if (style === 'default') {
    const idx = BASE_INDEX[type]
    if (idx >= 0 && idx < styled.length) {
      styled[idx] = base
    }
  }

  return styled
}
