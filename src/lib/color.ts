import {
  parse,
  formatHex,
  converter,
  displayable,
  clampChroma,
} from 'culori'

/* ─── Canonical internal representation ─── */
export interface OklchColor {
  l: number // 0–1
  c: number // 0–0.4+
  h: number // 0–360
  _hex?: string // original sRGB hex preserved from input to avoid round-trip drift
}

export type ColorFormat =
  | 'hex'
  | 'rgb'
  | 'hsl'
  | 'hsb'
  | 'oklch'
  | 'cmyk'
  | 'lab'
  | 'lch'

export const COLOR_FORMATS: { id: ColorFormat; label: string }[] = [
  { id: 'hex', label: 'HEX' },
  { id: 'rgb', label: 'RGB' },
  { id: 'hsl', label: 'HSL' },
  { id: 'hsb', label: 'HSB' },
  { id: 'oklch', label: 'OKLCH' },
  { id: 'cmyk', label: 'CMYK' },
  { id: 'lab', label: 'LAB' },
  { id: 'lch', label: 'LCH' },
]

/* ─── Converters ─── */
const toOklchSpace = converter('oklch')
const toRgbSpace = converter('rgb')
const toHslSpace = converter('hsl')
const toLabSpace = converter('lab')
const toLchSpace = converter('lch')

/* ─── Helper: safely get a number from a converter result ─── */
function n(val: unknown, fallback = 0): number {
  return typeof val === 'number' && !Number.isNaN(val) ? val : fallback
}

/* ─── Parse any CSS color string → OklchColor ─── */
export function parseColor(input: string): OklchColor | null {
  try {
    const parsed = parse(input)
    if (!parsed) return null
    const oklch = toOklchSpace(parsed) as Record<string, unknown>

    // Preserve original sRGB hex so we can display it without round-trip drift
    const originalHex = formatHex(parsed)

    return {
      l: n(oklch.l, 0.5),
      c: n(oklch.c, 0),
      h: n(oklch.h, 0),
      _hex: originalHex ?? undefined,
    }
  } catch {
    return null
  }
}

/* ─── OklchColor → culori-compatible object ─── */
function toCulori(color: OklchColor) {
  return { mode: 'oklch' as const, l: color.l, c: color.c, h: color.h }
}

/* ─── Gamut-safe conversion: prefer direct RGB, only clamp chroma for out-of-gamut ─── */
function toSafeRgb(color: OklchColor) {
  const culoriColor = toCulori(color)
  if (displayable(culoriColor)) {
    // In-gamut: convert directly — no binary search, no precision loss
    return toRgbSpace(culoriColor)
  }
  // Out-of-gamut: use chroma reduction to fit into sRGB
  const clamped = clampChroma(culoriColor, 'oklch')
  return toRgbSpace(clamped)
}

/* ─── Get display hex for rendering backgrounds ─── */
export function toHexValue(color: OklchColor): string {
  // Use preserved original hex if available — avoids OKLCH round-trip drift
  if (color._hex) return color._hex

  const rgb = toSafeRgb(color) as Record<string, unknown>
  const r = Math.round(clamp(n(rgb.r), 0, 1) * 255)
  const g = Math.round(clamp(n(rgb.g), 0, 1) * 255)
  const b = Math.round(clamp(n(rgb.b), 0, 1) * 255)
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`
}

/* ─── Formatting functions for all 8 color spaces ─── */
const round = (v: number, d = 1) => Math.round(v * 10 ** d) / 10 ** d

export function formatColor(color: OklchColor, format: ColorFormat): string {
  // If we have the original hex, convert from that for perfect fidelity
  const rgbSource = color._hex
    ? toRgbSpace(parse(color._hex)!)
    : toSafeRgb(color)

  const rgbRaw = rgbSource as Record<string, unknown>

  switch (format) {
    case 'hex': {
      return toHexValue(color)
    }

    case 'rgb': {
      const r = Math.round(clamp(n(rgbRaw.r), 0, 1) * 255)
      const g = Math.round(clamp(n(rgbRaw.g), 0, 1) * 255)
      const b = Math.round(clamp(n(rgbRaw.b), 0, 1) * 255)
      return `rgb(${r}, ${g}, ${b})`
    }

    case 'hsl': {
      const raw = toHslSpace(rgbSource) as Record<string, unknown>
      const h = round(n(raw.h), 1)
      const s = round(n(raw.s) * 100, 1)
      const l = round(n(raw.l) * 100, 1)
      return `hsl(${h}, ${s}%, ${l}%)`
    }

    case 'hsb': {
      const r = clamp(n(rgbRaw.r), 0, 1)
      const g = clamp(n(rgbRaw.g), 0, 1)
      const b = clamp(n(rgbRaw.b), 0, 1)
      const max = Math.max(r, g, b)
      const min = Math.min(r, g, b)
      const d = max - min
      let h = 0
      if (d !== 0) {
        if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60
        else if (max === g) h = ((b - r) / d + 2) * 60
        else h = ((r - g) / d + 4) * 60
      }
      const s = max === 0 ? 0 : d / max
      return `hsb(${round(h, 1)}, ${round(s * 100, 1)}%, ${round(max * 100, 1)}%)`
    }

    case 'oklch': {
      const l = round(color.l * 100, 1)
      const c = round(color.c, 3)
      const h = round(color.h, 1)
      return `oklch(${l}% ${c} ${h})`
    }

    case 'cmyk': {
      const r = clamp(n(rgbRaw.r), 0, 1)
      const g = clamp(n(rgbRaw.g), 0, 1)
      const b = clamp(n(rgbRaw.b), 0, 1)
      const k = 1 - Math.max(r, g, b)
      if (k >= 1) return `cmyk(0%, 0%, 0%, 100%)`
      const cc = round(((1 - r - k) / (1 - k)) * 100, 1)
      const m = round(((1 - g - k) / (1 - k)) * 100, 1)
      const y = round(((1 - b - k) / (1 - k)) * 100, 1)
      return `cmyk(${cc}%, ${m}%, ${y}%, ${round(k * 100, 1)}%)`
    }

    case 'lab': {
      const raw = toLabSpace(rgbSource) as Record<string, unknown>
      const l = round(n(raw.l), 1)
      const a = round(n(raw.a), 1)
      const b = round(n(raw.b), 1)
      return `lab(${l} ${a} ${b})`
    }

    case 'lch': {
      const raw = toLchSpace(rgbSource) as Record<string, unknown>
      const l = round(n(raw.l), 1)
      const c = round(n(raw.c), 1)
      const h = round(n(raw.h), 1)
      return `lch(${l} ${c} ${h})`
    }

    default:
      return toHexValue(color)
  }
}

/* ─── Utility: random pleasant color ─── */
export function randomColor(): OklchColor {
  const color: OklchColor = {
    l: 0.55 + Math.random() * 0.25,
    c: 0.08 + Math.random() * 0.18,
    h: Math.random() * 360,
  }
  // Compute hex once and freeze it so the input and palette swatch stay in sync
  color._hex = toHexValue(color)
  return color
}

/* ─── Utility: luminance-based text color ─── */
export function textColorFor(color: OklchColor): string {
  return color.l > 0.65 ? '#111114' : '#f0f0f2'
}

/* ─── Clamp helper ─── */
export function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v))
}

/* ─── Normalize hue to 0-360 ─── */
export function normHue(h: number): number {
  return ((h % 360) + 360) % 360
}
