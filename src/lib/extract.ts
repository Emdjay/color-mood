import { type OklchColor, parseColor } from './color'

/*
 * Extract dominant colors from an image using quantization.
 * Uses a simplified median-cut algorithm on downsampled pixel data.
 */

interface RGB {
  r: number
  g: number
  b: number
}

function readPixelsFromSource(
  source: HTMLImageElement | ImageBitmap,
  maxSize = 128,
): RGB[] {
  const w = source instanceof HTMLImageElement
    ? (source.naturalWidth || source.width)
    : source.width
  const h = source instanceof HTMLImageElement
    ? (source.naturalHeight || source.height)
    : source.height
  if (w === 0 || h === 0) return []

  const scale = Math.min(1, maxSize / Math.max(w, h))
  const tw = Math.max(1, Math.round(w * scale))
  const th = Math.max(1, Math.round(h * scale))

  const canvas = document.createElement('canvas')
  canvas.width = tw
  canvas.height = th
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return []

  ctx.drawImage(source, 0, 0, tw, th)

  // Force GPU pipeline to flush: toDataURL is synchronous and must
  // read back all pixel data, ensuring drawImage has fully completed.
  canvas.toDataURL()

  const data = ctx.getImageData(0, 0, tw, th).data

  const pixels: RGB[] = []
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue
    pixels.push({ r: data[i], g: data[i + 1], b: data[i + 2] })
  }
  return pixels
}

/* ─── Median cut quantization ─── */
interface Box {
  pixels: RGB[]
}

function channelRange(pixels: RGB[], ch: 'r' | 'g' | 'b'): number {
  let min = 255, max = 0
  for (const p of pixels) {
    if (p[ch] < min) min = p[ch]
    if (p[ch] > max) max = p[ch]
  }
  return max - min
}

function widestChannel(pixels: RGB[]): 'r' | 'g' | 'b' {
  const rr = channelRange(pixels, 'r')
  const gr = channelRange(pixels, 'g')
  const br = channelRange(pixels, 'b')
  if (rr >= gr && rr >= br) return 'r'
  if (gr >= rr && gr >= br) return 'g'
  return 'b'
}

function splitBox(box: Box): [Box, Box] {
  const ch = widestChannel(box.pixels)
  const sorted = [...box.pixels].sort((a, b) => a[ch] - b[ch])
  const mid = Math.floor(sorted.length / 2)
  return [
    { pixels: sorted.slice(0, mid) },
    { pixels: sorted.slice(mid) },
  ]
}

function averageColor(pixels: RGB[]): RGB {
  let rSum = 0, gSum = 0, bSum = 0
  for (const p of pixels) {
    rSum += p.r
    gSum += p.g
    bSum += p.b
  }
  const n = pixels.length
  return {
    r: Math.round(rSum / n),
    g: Math.round(gSum / n),
    b: Math.round(bSum / n),
  }
}

function medianCut(pixels: RGB[], numColors: number): RGB[] {
  let boxes: Box[] = [{ pixels }]

  while (boxes.length < numColors) {
    boxes.sort((a, b) => b.pixels.length - a.pixels.length)
    const largest = boxes[0]
    if (largest.pixels.length < 2) break
    const [a, b] = splitBox(largest)
    boxes = [a, b, ...boxes.slice(1)]
  }

  return boxes
    .filter((b) => b.pixels.length > 0)
    .map((b) => averageColor(b.pixels))
    .slice(0, numColors)
}

/* ─── Public API ─── */

function rgbToOklch(rgbColors: RGB[]): OklchColor[] {
  return rgbColors
    .map((c) => {
      const hex = `#${c.r.toString(16).padStart(2, '0')}${c.g.toString(16).padStart(2, '0')}${c.b.toString(16).padStart(2, '0')}`
      return parseColor(hex)
    })
    .filter((c): c is OklchColor => c !== null)
}

function loadImageElement(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const img = new Image()
      img.onload = async () => {
        try { await img.decode() } catch { /* ok */ }
        // Wait two full animation frames to ensure all deferred
        // decoding and GPU compositing has finished
        await new Promise<void>(r => requestAnimationFrame(() => r()))
        await new Promise<void>(r => requestAnimationFrame(() => r()))
        resolve(img)
      }
      img.onerror = reject
      img.src = reader.result as string
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

export async function extractColorsFromFile(
  file: File,
  count = 5,
): Promise<{ previewUrl: string; colors: OklchColor[] }> {
  // 1. Load image via HTMLImageElement + decode + wait for frames
  const img = await loadImageElement(file)

  // 2. Read pixels using canvas with GPU flush
  const pixels = readPixelsFromSource(img)

  // 3. Create preview URL
  const previewUrl = URL.createObjectURL(file)

  if (pixels.length === 0) return { previewUrl, colors: [] }
  const colors = rgbToOklch(medianCut(pixels, count))
  return { previewUrl, colors }
}
