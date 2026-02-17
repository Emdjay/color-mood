import { toPng, toSvg } from 'html-to-image'
import { type OklchColor, formatColor, toHexValue, type ColorFormat } from './color'

/* ─── Copy text to clipboard ─── */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(ta)
    return ok
  }
}

/* ─── Copy all palette colors ─── */
export function formatPaletteText(
  colors: OklchColor[],
  format: ColorFormat,
): string {
  return colors.map((c) => formatColor(c, format)).join('\n')
}

/* ─── CSS Variables export ─── */
export function toCssVariables(
  colors: OklchColor[],
  format: ColorFormat,
): string {
  const vars = colors
    .map((c, i) => `  --color-${i + 1}: ${formatColor(c, format)};`)
    .join('\n')
  return `:root {\n${vars}\n}`
}

/* ─── JSON export ─── */
export function toJsonExport(
  colors: OklchColor[],
  format: ColorFormat,
): string {
  const arr = colors.map((c, i) => ({
    index: i + 1,
    value: formatColor(c, format),
    hex: toHexValue(c),
  }))
  return JSON.stringify(arr, null, 2)
}

/* ─── Download a text file ─── */
function downloadFile(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

/* ─── Download PNG of palette ─── */
export async function downloadPng(element: HTMLElement, filename = 'color-mood-palette.png') {
  const dataUrl = await toPng(element, {
    pixelRatio: 3,
    backgroundColor: '#08080a',
  })
  const a = document.createElement('a')
  a.href = dataUrl
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
}

/* ─── Download SVG of palette ─── */
export async function downloadSvg(element: HTMLElement, filename = 'color-mood-palette.svg') {
  const dataUrl = await toSvg(element, { backgroundColor: '#08080a' })
  const a = document.createElement('a')
  a.href = dataUrl
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
}

/* ─── Download CSS file ─── */
export function downloadCss(colors: OklchColor[], format: ColorFormat) {
  downloadFile(toCssVariables(colors, format), 'color-mood-palette.css', 'text/css')
}

/* ─── Download JSON file ─── */
export function downloadJson(colors: OklchColor[], format: ColorFormat) {
  downloadFile(toJsonExport(colors, format), 'color-mood-palette.json', 'application/json')
}

/* ─── Download a binary file ─── */
function downloadBinaryFile(data: ArrayBuffer, filename: string, mime: string) {
  const blob = new Blob([data], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

/* ─── Adobe Swatch Exchange (.ase) export ─── */
function encodeUTF16BE(str: string): number[] {
  const bytes: number[] = []
  for (let i = 0; i < str.length; i++) {
    const code = str.charCodeAt(i)
    bytes.push((code >> 8) & 0xff, code & 0xff)
  }
  bytes.push(0x00, 0x00)
  return bytes
}

function float32Bytes(value: number): number[] {
  const buf = new ArrayBuffer(4)
  new DataView(buf).setFloat32(0, value, false)
  return Array.from(new Uint8Array(buf))
}

function int32Bytes(value: number): number[] {
  const buf = new ArrayBuffer(4)
  new DataView(buf).setInt32(0, value, false)
  return Array.from(new Uint8Array(buf))
}

function int16Bytes(value: number): number[] {
  const buf = new ArrayBuffer(2)
  new DataView(buf).setInt16(0, value, false)
  return Array.from(new Uint8Array(buf))
}

export function buildAseFile(colors: OklchColor[]): ArrayBuffer {
  const rgbColors = colors.map((c) => {
    const hex = toHexValue(c)
    const r = parseInt(hex.slice(1, 3), 16) / 255
    const g = parseInt(hex.slice(3, 5), 16) / 255
    const b = parseInt(hex.slice(5, 7), 16) / 255
    return { r, g, b, name: hex.toUpperCase() }
  })

  const chunks: number[] = []

  // Group start chunk (type 0xC001)
  const groupName = 'Color Mood'
  const groupNameEncoded = encodeUTF16BE(groupName)
  const groupChunkData = [...int16Bytes(groupName.length + 1), ...groupNameEncoded]
  chunks.push(
    0xc0, 0x01, 0x00, 0x00,
    ...int32Bytes(groupChunkData.length),
    ...groupChunkData,
  )

  // Color chunks (type 0x0001)
  for (const color of rgbColors) {
    const nameEncoded = encodeUTF16BE(color.name)
    const nameLen = color.name.length + 1
    const colorData = [
      ...int16Bytes(nameLen),
      ...nameEncoded,
      0x52, 0x47, 0x42, 0x20,  // "RGB "
      ...float32Bytes(color.r),
      ...float32Bytes(color.g),
      ...float32Bytes(color.b),
      0x00, 0x02,  // color type: normal
    ]
    chunks.push(
      0x00, 0x01, 0x00, 0x00,
      ...int32Bytes(colorData.length),
      ...colorData,
    )
  }

  // Group end chunk (type 0xC002)
  chunks.push(0xc0, 0x02, 0x00, 0x00, ...int32Bytes(0))

  // Number of blocks = 1 group start + N colors + 1 group end
  const blockCount = rgbColors.length + 2

  // Build final file
  const header = [
    0x41, 0x53, 0x45, 0x46,  // "ASEF"
    0x00, 0x01, 0x00, 0x00,  // version 1.0
    ...int32Bytes(blockCount),
  ]

  const fileBytes = new Uint8Array([...header, ...chunks])
  return fileBytes.buffer
}

export function downloadAse(colors: OklchColor[]) {
  const ase = buildAseFile(colors)
  downloadBinaryFile(ase, 'color-mood-palette.ase', 'application/octet-stream')
}

/* ─── Generate shareable URL ─── */
export function generateShareUrl(
  color: OklchColor,
  paletteType: string,
  paletteStyle: string,
  colorFormat: string,
): string {
  const params = new URLSearchParams({
    l: color.l.toFixed(3),
    c: color.c.toFixed(3),
    h: color.h.toFixed(1),
    type: paletteType,
    style: paletteStyle,
    format: colorFormat,
  })
  return `${window.location.origin}${window.location.pathname}?${params}`
}
