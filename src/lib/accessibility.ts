import { type OklchColor, toHexValue } from './color'
import { converter } from 'culori'

const toSrgb = converter('rgb')

/* ─── Relative luminance per WCAG 2.1 ─── */
function srgbChannel(c: number): number {
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
}

export function relativeLuminance(color: OklchColor): number {
  const rgb = toSrgb({ mode: 'oklch', l: color.l, c: color.c, h: color.h }) as Record<string, unknown>
  const r = srgbChannel(Math.max(0, Math.min(1, (rgb.r as number) ?? 0)))
  const g = srgbChannel(Math.max(0, Math.min(1, (rgb.g as number) ?? 0)))
  const b = srgbChannel(Math.max(0, Math.min(1, (rgb.b as number) ?? 0)))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/* ─── WCAG contrast ratio ─── */
export function contrastRatio(a: OklchColor, b: OklchColor): number {
  const la = relativeLuminance(a)
  const lb = relativeLuminance(b)
  const lighter = Math.max(la, lb)
  const darker = Math.min(la, lb)
  return (lighter + 0.05) / (darker + 0.05)
}

/* ─── WCAG grade ─── */
export type WcagGrade = 'AAA' | 'AA' | 'AA Large' | 'Fail'

export function wcagGrade(ratio: number): WcagGrade {
  if (ratio >= 7) return 'AAA'
  if (ratio >= 4.5) return 'AA'
  if (ratio >= 3) return 'AA Large'
  return 'Fail'
}

/* ─── Generate all unique pairs from palette ─── */
export interface ContrastPair {
  i: number
  j: number
  hexA: string
  hexB: string
  ratio: number
  grade: WcagGrade
}

export function analyzeContrast(colors: OklchColor[]): ContrastPair[] {
  const pairs: ContrastPair[] = []
  for (let i = 0; i < colors.length; i++) {
    for (let j = i + 1; j < colors.length; j++) {
      const ratio = contrastRatio(colors[i], colors[j])
      pairs.push({
        i,
        j,
        hexA: toHexValue(colors[i]),
        hexB: toHexValue(colors[j]),
        ratio,
        grade: wcagGrade(ratio),
      })
    }
  }
  pairs.sort((a, b) => b.ratio - a.ratio)
  return pairs
}
