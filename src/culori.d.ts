declare module 'culori' {
  interface Color {
    mode: string
    [key: string]: unknown
  }

  interface Oklch extends Color {
    mode: 'oklch'
    l?: number
    c?: number
    h?: number
  }

  interface Rgb extends Color {
    mode: 'rgb'
    r?: number
    g?: number
    b?: number
  }

  interface Hsl extends Color {
    mode: 'hsl'
    h?: number
    s?: number
    l?: number
  }

  interface Lab extends Color {
    mode: 'lab'
    l?: number
    a?: number
    b?: number
  }

  interface Lch extends Color {
    mode: 'lch'
    l?: number
    c?: number
    h?: number
  }

  export function parse(color: string): Color | undefined
  export function formatHex(color: Color): string | undefined
  export function converter(
    mode: string,
  ): (color: Color) => Record<string, unknown> & Color
  export function displayable(color: Color): boolean
  export function clampChroma(color: Color, mode: string): Color

  export type { Color, Oklch, Rgb, Hsl, Lab, Lch }
}
