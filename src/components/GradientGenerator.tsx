import { useState, useMemo, useCallback, useRef } from 'react'
import { type OklchColor, toHexValue, textColorFor } from '../lib/color'
import {
  type GradientConfig,
  GRADIENT_TYPES,
  GRADIENT_PRESETS,
  buildGradientCSS,
} from '../lib/gradients'

interface Props {
  colors: OklchColor[]
  onToast: (msg: string) => void
}

/* ─── Resolution presets ─── */
const RESOLUTION_PRESETS = [
  { label: 'Square 1080', w: 1080, h: 1080 },
  { label: 'Landscape HD', w: 1920, h: 1080 },
  { label: 'Portrait HD', w: 1080, h: 1920 },
  { label: 'Instagram', w: 1080, h: 1350 },
  { label: 'Twitter Header', w: 1500, h: 500 },
  { label: 'Custom', w: 0, h: 0 },
] as const

export default function GradientGenerator({ colors, onToast }: Props) {
  const [config, setConfig] = useState<GradientConfig>(GRADIENT_PRESETS[0].config)
  const [customAngle, setCustomAngle] = useState(135)

  // Resolution state
  const [resPreset, setResPreset] = useState(0)
  const [customW, setCustomW] = useState(1920)
  const [customH, setCustomH] = useState(1080)
  const [showExport, setShowExport] = useState(false)

  const canvasRef = useRef<HTMLCanvasElement>(null)

  const activeConfig = useMemo(
    () => ({ ...config, angle: config.type === 'radial' ? 0 : customAngle }),
    [config, customAngle],
  )

  const cssValue = useMemo(
    () => buildGradientCSS(activeConfig, colors),
    [activeConfig, colors],
  )

  const cssDeclaration = `background: ${cssValue};`

  // Current export dimensions
  const exportW = RESOLUTION_PRESETS[resPreset].w || customW
  const exportH = RESOLUTION_PRESETS[resPreset].h || customH

  // Stop hex colors
  const stopHexes = useMemo(
    () => activeConfig.colors.map((i) => toHexValue(colors[i])),
    [activeConfig, colors],
  )

  /* ─── Handlers ─── */

  const handleCopyCSS = useCallback(() => {
    navigator.clipboard.writeText(cssDeclaration)
    onToast('Copied CSS gradient')
  }, [cssDeclaration, onToast])

  const handlePreset = useCallback((preset: typeof GRADIENT_PRESETS[number]) => {
    setConfig(preset.config)
    if (preset.config.type !== 'radial') {
      setCustomAngle(preset.config.angle)
    }
  }, [])

  const toggleColor = useCallback((index: number) => {
    setConfig((prev) => {
      const has = prev.colors.includes(index)
      let next: number[]
      if (has && prev.colors.length > 2) {
        next = prev.colors.filter((i) => i !== index)
      } else if (!has) {
        next = [...prev.colors, index].sort((a, b) => a - b)
      } else {
        return prev
      }
      return { ...prev, colors: next }
    })
  }, [])

  const handleCopyStopColor = useCallback(
    (hex: string) => {
      navigator.clipboard.writeText(hex)
      onToast(`Copied ${hex}`)
    },
    [onToast],
  )

  const handleCopyAllStops = useCallback(() => {
    navigator.clipboard.writeText(stopHexes.join('\n'))
    onToast(`Copied ${stopHexes.length} stop colors`)
  }, [stopHexes, onToast])

  /* ─── Canvas-based gradient rendering for export ─── */
  const renderGradientToCanvas = useCallback(
    (w: number, h: number): HTMLCanvasElement => {
      const canvas = canvasRef.current ?? document.createElement('canvas')
      canvas.width = w
      canvas.height = h
      const ctx = canvas.getContext('2d')!

      const hexStops = activeConfig.colors.map((i) => toHexValue(colors[i]))

      if (activeConfig.type === 'linear') {
        const rad = (activeConfig.angle * Math.PI) / 180
        const cos = Math.cos(rad)
        const sin = Math.sin(rad)
        const halfDiag = Math.sqrt(w * w + h * h) / 2
        const cx = w / 2
        const cy = h / 2
        const grad = ctx.createLinearGradient(
          cx - cos * halfDiag, cy - sin * halfDiag,
          cx + cos * halfDiag, cy + sin * halfDiag,
        )
        hexStops.forEach((hex, i) => grad.addColorStop(i / (hexStops.length - 1), hex))
        ctx.fillStyle = grad
      } else if (activeConfig.type === 'radial') {
        const r = Math.max(w, h) / 2
        const grad = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, r)
        hexStops.forEach((hex, i) => grad.addColorStop(i / (hexStops.length - 1), hex))
        ctx.fillStyle = grad
      } else {
        const grad = ctx.createConicGradient(
          (activeConfig.angle * Math.PI) / 180,
          w / 2,
          h / 2,
        )
        hexStops.forEach((hex, i) => grad.addColorStop(i / (hexStops.length - 1), hex))
        ctx.fillStyle = grad
      }

      ctx.fillRect(0, 0, w, h)
      return canvas
    },
    [activeConfig, colors],
  )

  const handleDownloadPNG = useCallback(() => {
    const canvas = renderGradientToCanvas(exportW, exportH)
    canvas.toBlob((blob) => {
      if (!blob) return
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `gradient-${exportW}x${exportH}.png`
      a.click()
      URL.revokeObjectURL(url)
      onToast(`Downloaded PNG ${exportW}×${exportH}`)
    }, 'image/png')
  }, [renderGradientToCanvas, exportW, exportH, onToast])

  const handleDownloadSVG = useCallback(() => {
    const hexStops = activeConfig.colors.map((i) => toHexValue(colors[i]))
    let defsContent = ''
    const gradId = 'grad'

    if (activeConfig.type === 'linear') {
      const rad = (activeConfig.angle * Math.PI) / 180
      const x1 = 50 - Math.cos(rad) * 50
      const y1 = 50 - Math.sin(rad) * 50
      const x2 = 50 + Math.cos(rad) * 50
      const y2 = 50 + Math.sin(rad) * 50
      const stops = hexStops
        .map((hex, i) => `<stop offset="${(i / (hexStops.length - 1) * 100).toFixed(1)}%" stop-color="${hex}"/>`)
        .join('\n      ')
      defsContent = `<linearGradient id="${gradId}" x1="${x1.toFixed(1)}%" y1="${y1.toFixed(1)}%" x2="${x2.toFixed(1)}%" y2="${y2.toFixed(1)}%">\n      ${stops}\n    </linearGradient>`
    } else if (activeConfig.type === 'radial') {
      const stops = hexStops
        .map((hex, i) => `<stop offset="${(i / (hexStops.length - 1) * 100).toFixed(1)}%" stop-color="${hex}"/>`)
        .join('\n      ')
      defsContent = `<radialGradient id="${gradId}" cx="50%" cy="50%" r="50%">\n      ${stops}\n    </radialGradient>`
    } else {
      const stops = hexStops
        .map((hex, i) => `<stop offset="${(i / (hexStops.length - 1) * 100).toFixed(1)}%" stop-color="${hex}"/>`)
        .join('\n      ')
      defsContent = `<radialGradient id="${gradId}" cx="50%" cy="50%" r="50%">\n      ${stops}\n    </radialGradient>`
    }

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${exportW}" height="${exportH}" viewBox="0 0 ${exportW} ${exportH}">
  <defs>
    ${defsContent}
  </defs>
  <rect width="${exportW}" height="${exportH}" fill="url(#${gradId})"/>
</svg>`

    const blob = new Blob([svg], { type: 'image/svg+xml' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `gradient-${exportW}x${exportH}.svg`
    a.click()
    URL.revokeObjectURL(url)
    onToast(`Downloaded SVG ${exportW}×${exportH}`)
  }, [activeConfig, colors, exportW, exportH, onToast])

  return (
    <div>
      <h3 className="text-[11px] uppercase tracking-[0.15em] text-text-tertiary font-medium mb-1">
        Gradient Generator
      </h3>
      <p className="text-[11px] text-text-tertiary/60 mb-4">
        Build gradients from your palette. Download as PNG or SVG for Canva, Figma, or any design tool.
      </p>

      {/* Hidden canvas for rendering */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Preview */}
      <div
        className="w-full h-32 sm:h-40 rounded-xl mb-4 transition-all duration-500"
        style={{ background: cssValue }}
      />

      {/* Presets */}
      <div className="flex flex-wrap gap-1.5 mb-4">
        {GRADIENT_PRESETS.map((preset) => {
          const isActive =
            preset.config.type === config.type &&
            JSON.stringify(preset.config.colors) === JSON.stringify(config.colors)
          return (
            <button
              key={preset.label}
              onClick={() => handlePreset(preset)}
              className={`control-btn text-xs ${isActive ? 'control-btn-active' : 'control-btn-inactive'}`}
            >
              {preset.label}
            </button>
          )
        })}
      </div>

      {/* Controls row */}
      <div className="flex flex-wrap items-center gap-4 mb-4">
        {/* Gradient type */}
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] text-text-tertiary uppercase tracking-wider">Type</span>
          {GRADIENT_TYPES.map((gt) => (
            <button
              key={gt.id}
              onClick={() => setConfig((prev) => ({ ...prev, type: gt.id }))}
              className={`text-xs px-2 py-1 rounded-lg transition-colors ${
                config.type === gt.id
                  ? 'bg-white/10 text-text-primary'
                  : 'text-text-tertiary hover:text-text-secondary'
              }`}
            >
              {gt.label}
            </button>
          ))}
        </div>

        {/* Angle slider */}
        {config.type !== 'radial' && (
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-text-tertiary uppercase tracking-wider">Angle</span>
            <input
              type="range"
              min="0"
              max="360"
              value={customAngle}
              onChange={(e) => setCustomAngle(Number(e.target.value))}
              className="w-24 sm:w-32 accent-accent cursor-pointer"
            />
            <span className="text-xs font-mono text-text-secondary w-8 text-right">
              {customAngle}°
            </span>
          </div>
        )}
      </div>

      {/* Color stop toggles */}
      <div className="flex items-center gap-2 mb-4">
        <span className="text-[10px] text-text-tertiary uppercase tracking-wider">Stops</span>
        {colors.slice(0, 5).map((c, i) => {
          const active = config.colors.includes(i)
          return (
            <button
              key={i}
              onClick={() => toggleColor(i)}
              className={`w-7 h-7 rounded-lg border-2 transition-all ${
                active ? 'border-white/50 scale-110' : 'border-transparent opacity-40 hover:opacity-70'
              }`}
              style={{ backgroundColor: toHexValue(c) }}
              title={`Color ${i + 1}`}
            />
          )
        })}
      </div>

      {/* ─── Stop Colors (for Canva brand palette) ─── */}
      <div className="mb-4 p-3 rounded-lg bg-surface-0/40">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] text-text-tertiary uppercase tracking-wider">
            Stop Colors — paste into Canva brand colors
          </span>
          <button
            onClick={handleCopyAllStops}
            className="text-[9px] text-text-tertiary/50 hover:text-accent transition-colors"
          >
            Copy all
          </button>
        </div>
        <div className="flex gap-2">
          {stopHexes.map((hex, i) => (
            <button
              key={i}
              onClick={() => handleCopyStopColor(hex)}
              className="flex-1 flex flex-col items-center gap-1 group/stop cursor-pointer"
            >
              <div
                className="w-full h-8 rounded-md border border-white/10
                           group-hover/stop:border-white/30 transition-all"
                style={{ backgroundColor: hex }}
              />
              <span
                className="text-[9px] font-mono transition-colors
                           group-hover/stop:text-text-primary"
                style={{ color: textColorFor({ l: 0.3, c: 0, h: 0 }) }}
              >
                {hex}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* CSS output */}
      <div className="flex items-stretch gap-2 mb-4">
        <div className="flex-1 bg-surface-0/50 rounded-lg px-3 py-2 font-mono text-xs
                        text-text-secondary overflow-x-auto no-scrollbar">
          {cssDeclaration}
        </div>
        <button
          onClick={handleCopyCSS}
          className="control-btn bg-surface-2 border-border text-text-secondary
                     hover:text-text-primary hover:border-border-strong text-xs flex-shrink-0"
        >
          Copy CSS
        </button>
      </div>

      {/* ─── Export / Download Section ─── */}
      <div className="border-t border-border-subtle pt-4">
        <button
          onClick={() => setShowExport(!showExport)}
          className="flex items-center gap-2 text-sm text-text-secondary hover:text-text-primary
                     transition-colors mb-3"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
               strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
          Download for Canva / Figma
          <svg
            width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
            className={`transition-transform duration-200 ${showExport ? 'rotate-180' : ''}`}
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </button>

        {showExport && (
          <div className="space-y-3">
            {/* Resolution picker */}
            <div>
              <span className="text-[10px] text-text-tertiary uppercase tracking-wider block mb-2">
                Resolution
              </span>
              <div className="flex flex-wrap gap-1.5">
                {RESOLUTION_PRESETS.map((rp, i) => (
                  <button
                    key={rp.label}
                    onClick={() => setResPreset(i)}
                    className={`control-btn text-xs ${
                      resPreset === i ? 'control-btn-active' : 'control-btn-inactive'
                    }`}
                  >
                    {rp.label}
                    {rp.w > 0 && (
                      <span className="text-text-tertiary/50 ml-1">
                        {rp.w}×{rp.h}
                      </span>
                    )}
                  </button>
                ))}
              </div>

              {/* Custom size inputs */}
              {RESOLUTION_PRESETS[resPreset].label === 'Custom' && (
                <div className="flex items-center gap-2 mt-2">
                  <input
                    type="number"
                    min="100"
                    max="8000"
                    value={customW}
                    onChange={(e) => setCustomW(Math.max(100, Number(e.target.value)))}
                    className="w-20 bg-surface-0/50 border border-border rounded-lg px-2 py-1.5
                               text-xs font-mono text-text-primary text-center focus:border-accent
                               focus:outline-none transition-colors"
                  />
                  <span className="text-text-tertiary text-xs">×</span>
                  <input
                    type="number"
                    min="100"
                    max="8000"
                    value={customH}
                    onChange={(e) => setCustomH(Math.max(100, Number(e.target.value)))}
                    className="w-20 bg-surface-0/50 border border-border rounded-lg px-2 py-1.5
                               text-xs font-mono text-text-primary text-center focus:border-accent
                               focus:outline-none transition-colors"
                  />
                  <span className="text-[10px] text-text-tertiary">px</span>
                </div>
              )}
            </div>

            {/* Download dimensions preview */}
            <div className="text-[10px] text-text-tertiary/60">
              Export size: {exportW} × {exportH}px
            </div>

            {/* Download buttons */}
            <div className="flex gap-2">
              <button
                onClick={handleDownloadPNG}
                className="control-btn bg-surface-2 border-border text-text-secondary
                           hover:text-text-primary hover:border-border-strong text-xs
                           flex items-center gap-1.5"
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                     strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
                Download PNG
              </button>
              <button
                onClick={handleDownloadSVG}
                className="control-btn bg-surface-2 border-border text-text-secondary
                           hover:text-text-primary hover:border-border-strong text-xs
                           flex items-center gap-1.5"
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                     strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
                Download SVG
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
