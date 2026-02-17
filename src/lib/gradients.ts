import { type OklchColor, toHexValue } from './color'

export type GradientType = 'linear' | 'radial' | 'conic'

export interface GradientConfig {
  type: GradientType
  angle: number       // degrees, used for linear
  colors: number[]    // indices into the palette (0-4)
}

export const GRADIENT_TYPES: { id: GradientType; label: string }[] = [
  { id: 'linear', label: 'Linear' },
  { id: 'radial', label: 'Radial' },
  { id: 'conic', label: 'Conic' },
]

export const GRADIENT_PRESETS: { label: string; config: GradientConfig }[] = [
  { label: '2-Color', config: { type: 'linear', angle: 135, colors: [0, 3] } },
  { label: '3-Color', config: { type: 'linear', angle: 135, colors: [0, 2, 4] } },
  { label: 'Full Sweep', config: { type: 'linear', angle: 135, colors: [0, 1, 2, 3, 4] } },
  { label: 'Radial 2', config: { type: 'radial', angle: 0, colors: [1, 4] } },
  { label: 'Radial 3', config: { type: 'radial', angle: 0, colors: [0, 2, 3] } },
  { label: 'Conic', config: { type: 'conic', angle: 0, colors: [0, 1, 2, 3, 4] } },
]

/**
 * Generate CSS gradient string from config and palette.
 */
export function buildGradientCSS(
  config: GradientConfig,
  palette: OklchColor[],
): string {
  const hexStops = config.colors.map((i) => toHexValue(palette[i]))
  const stopsStr = hexStops.join(', ')

  switch (config.type) {
    case 'linear':
      return `linear-gradient(${config.angle}deg, ${stopsStr})`
    case 'radial':
      return `radial-gradient(circle, ${stopsStr})`
    case 'conic':
      return `conic-gradient(from ${config.angle}deg, ${stopsStr})`
    default:
      return `linear-gradient(${config.angle}deg, ${stopsStr})`
  }
}
