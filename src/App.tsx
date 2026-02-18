import { useState, useCallback, useEffect, useMemo, useRef } from 'react'
import { type OklchColor, type ColorFormat, randomColor, toHexValue } from './lib/color'
import { type PaletteType, type PaletteStyle, generatePalette } from './lib/palettes'
import { type Mood } from './lib/moods'
import ColorInput from './components/ColorInput'
import PaletteView from './components/PaletteView'
import Controls from './components/Controls'
import MoodSelector from './components/MoodSelector'
import ExportPanel from './components/ExportPanel'
import LivePreview from './components/LivePreview'
import TypographyGuide, { type FontSelection } from './components/TypographyGuide'
import ImageExtractor from './components/ImageExtractor'
import ShadeRamp from './components/ShadeRamp'
import GradientGenerator from './components/GradientGenerator'
import PaletteBlobs from './components/PaletteBlobs'
import Toast from './components/Toast'

/* ─── URL State ─── */
function readUrlState(): {
  color?: OklchColor
  type?: PaletteType
  style?: PaletteStyle
  format?: ColorFormat
  mood?: string
} {
  const params = new URLSearchParams(window.location.search)
  const l = params.get('l')
  const c = params.get('c')
  const h = params.get('h')

  let color: OklchColor | undefined
  if (l && c && h) {
    const oklch: OklchColor = {
      l: parseFloat(l),
      c: parseFloat(c),
      h: parseFloat(h),
    }
    oklch._hex = toHexValue(oklch)
    color = oklch
  }

  return {
    color,
    type: (params.get('type') as PaletteType) || undefined,
    style: (params.get('style') as PaletteStyle) || undefined,
    format: (params.get('format') as ColorFormat) || undefined,
    mood: params.get('mood') || undefined,
  }
}

/* ─── Collapsible Section ─── */
function Section({
  title,
  defaultOpen = false,
  children,
}: {
  title: string
  defaultOpen?: boolean
  children: React.ReactNode
}) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="glass-panel overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-5 py-3.5 sm:px-6 sm:py-4
                   text-left hover:bg-white/[0.02] transition-colors"
      >
        <span className="text-sm font-medium text-text-primary">{title}</span>
        <svg
          width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
          className={`text-text-tertiary transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>
      {open && (
        <div className="px-5 pb-5 sm:px-6 sm:pb-6 border-t border-border-subtle pt-4">
          {children}
        </div>
      )}
    </div>
  )
}

/* ─── App ─── */
export default function App() {
  const urlState = useMemo(() => readUrlState(), [])

  const [baseColor, setBaseColor] = useState<OklchColor>(
    urlState.color ?? (() => {
      const c: OklchColor = { l: 0.637, c: 0.237, h: 25.5 }
      c._hex = toHexValue(c)
      return c
    })(),
  )
  const [paletteType, setPaletteType] = useState<PaletteType>(urlState.type ?? 'complementary')
  const [paletteStyle, setPaletteStyle] = useState<PaletteStyle>(urlState.style ?? 'default')
  const [colorFormat, setColorFormat] = useState<ColorFormat>(urlState.format ?? 'hex')
  const [exportOpen, setExportOpen] = useState(false)
  const [activeMood, setActiveMood] = useState<string | null>(urlState.mood ?? null)

  // Swatch locking
  const [locked, setLocked] = useState<boolean[]>([false, false, false, false, false])
  const prevColorsRef = useRef<OklchColor[]>([])

  const [fontOverride, setFontOverride] = useState<FontSelection | null>(null)

  const [toastMsg, setToastMsg] = useState('')
  const [toastVisible, setToastVisible] = useState(false)

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg)
    setToastVisible(true)
  }, [])

  const hideToast = useCallback(() => setToastVisible(false), [])

  // Toggle lock on a swatch
  const handleToggleLock = useCallback((index: number) => {
    setLocked((prev) => {
      const next = [...prev]
      next[index] = !next[index]
      return next
    })
  }, [])

  // Mood selection
  const handleMoodSelect = useCallback((mood: Mood) => {
    // Freeze hex on mood color so palette swatch stays consistent
    const color = mood.color._hex
      ? mood.color
      : { ...mood.color, _hex: toHexValue(mood.color) }
    setBaseColor(color)
    setPaletteType(mood.paletteType)
    setPaletteStyle(mood.paletteStyle)
    setActiveMood(mood.id)
    showToast(`${mood.word} — ${mood.tagline}`)
  }, [showToast])

  // Clear active mood when user manually tweaks settings
  const handleColorChange = useCallback((c: OklchColor) => {
    setBaseColor(c)
    setActiveMood(null)
  }, [])

  const handleTypeChange = useCallback((t: PaletteType) => {
    setPaletteType(t)
    setActiveMood(null)
  }, [])

  const handleStyleChange = useCallback((s: PaletteStyle) => {
    setPaletteStyle(s)
    setActiveMood(null)
  }, [])

  // Special state: when image extraction overrides the generated palette
  const [extractedOverride, setExtractedOverride] = useState<OklchColor[] | null>(null)
  const applyingExtractRef = useRef(false)

  // Image extraction: apply extracted colors directly, override locks
  const handleImageExtract = useCallback((extracted: OklchColor[]) => {
    applyingExtractRef.current = true
    if (extracted.length > 0) {
      setBaseColor(extracted[Math.floor(extracted.length / 2)])
      setActiveMood(null)
    }
    setExtractedOverride(extracted)
    setLocked([false, false, false, false, false])
  }, [])

  // Clear extracted override when user manually changes palette settings
  useEffect(() => {
    if (applyingExtractRef.current) {
      applyingExtractRef.current = false
      return
    }
    setExtractedOverride(null)
  }, [baseColor, paletteType, paletteStyle])

  // Generate palette (with lock merging)
  const paletteKey = `${baseColor.l}-${baseColor.c}-${baseColor.h}-${paletteType}-${paletteStyle}`
  const colors = useMemo(() => {
    // If we have an extracted override, use that
    if (extractedOverride && extractedOverride.length >= 5) {
      return extractedOverride.slice(0, 5)
    }

    const generated = generatePalette(baseColor, paletteType, paletteStyle)

    // Merge locked swatches from previous palette
    const prev = prevColorsRef.current
    if (prev.length === generated.length) {
      return generated.map((c, i) => (locked[i] && prev[i] ? prev[i] : c))
    }
    return generated
  }, [paletteKey, locked, extractedOverride])

  // Keep prev colors in sync
  useEffect(() => {
    prevColorsRef.current = colors
  }, [colors])

  // Keyboard shortcuts
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return

      if (e.code === 'Space') {
        e.preventDefault()
        setBaseColor(randomColor())
        setActiveMood(null)
      }
      if (e.key === 'Escape' && exportOpen) {
        setExportOpen(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [exportOpen])

  // Sync URL
  useEffect(() => {
    const params = new URLSearchParams({
      l: baseColor.l.toFixed(3),
      c: baseColor.c.toFixed(3),
      h: baseColor.h.toFixed(1),
      type: paletteType,
      style: paletteStyle,
      format: colorFormat,
    })
    if (activeMood) params.set('mood', activeMood)
    const url = `${window.location.pathname}?${params}`
    window.history.replaceState(null, '', url)
  }, [baseColor, paletteType, paletteStyle, colorFormat, activeMood])

  // Dynamic accent from base color
  const accentHex = toHexValue(baseColor)

  // Adaptive background: lightness shifts based on palette brightness
  const adaptiveBg = useMemo(() => {
    const avgL = colors.reduce((sum, c) => sum + c.l, 0) / colors.length
    // Dark palettes ~#0e0e12, bright palettes lighten to ~#1e1e26
    const base = 14
    const boost = Math.round(avgL * 16)
    const r = base + boost
    const g = base + boost
    const b = base + boost + 4
    return `rgb(${r}, ${g}, ${b})`
  }, [colors])

  // Count locked
  const lockedCount = locked.filter(Boolean).length

  return (
    <div
      className="min-h-dvh flex flex-col relative"
      style={{ backgroundColor: adaptiveBg, transition: 'background-color 1.2s ease' }}
    >
      {/* ─── Animated Background Blobs ─── */}
      <PaletteBlobs colors={colors} />

      {/* ─── Header ─── */}
      <header className="relative z-20 border-b border-border-subtle bg-surface-0/90 backdrop-blur-xl">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="w-8 h-8 rounded-lg transition-colors duration-500"
              style={{ backgroundColor: accentHex }}
            />
            <div>
              <h1 className="font-display font-bold text-lg leading-none text-text-primary">
                Color Mood
              </h1>
              <p className="text-[10px] uppercase tracking-[0.2em] text-text-tertiary mt-0.5">
                Palette Synthesizer
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Lock indicator */}
            {lockedCount > 0 && (
              <span className="text-[10px] text-text-tertiary font-mono hidden sm:inline">
                {lockedCount} locked
              </span>
            )}

            {/* Export button */}
            <button
              onClick={() => setExportOpen(true)}
              className="control-btn flex items-center gap-2 bg-surface-2 border-border
                         text-text-secondary hover:text-text-primary hover:border-border-strong
                         transition-all"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                   strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
              <span className="hidden sm:inline">Export</span>
            </button>
          </div>
        </div>
      </header>

      {/* ─── Main Content ─── */}
      <main className="flex-1 flex flex-col relative z-10">
        <div className="max-w-[1400px] mx-auto w-full px-4 sm:px-6 flex-1 flex flex-col py-5 gap-4">
          {/* Top bar: color input */}
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <ColorInput color={baseColor} onChange={handleColorChange} />

            <div className="hidden lg:flex items-center gap-1.5 text-text-tertiary text-xs">
              <kbd className="px-1.5 py-0.5 rounded bg-surface-2 border border-border text-[10px] font-mono">
                Space
              </kbd>
              <span>random</span>
              <span className="mx-2 opacity-30">|</span>
              <span>Click swatch to copy</span>
              <span className="mx-2 opacity-30">|</span>
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none"
                   stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
                   className="opacity-50 inline">
                <rect x="3" y="11" width="18" height="11" rx="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
              <span> to lock swatches</span>
            </div>
          </div>

          {/* Mood Selector */}
          <div className="glass-panel p-4 sm:p-5">
            <MoodSelector activeMood={activeMood} onSelect={handleMoodSelect} />
          </div>

          {/* Palette Display */}
          <PaletteView
            colors={colors}
            format={colorFormat}
            locked={locked}
            onToggleLock={handleToggleLock}
            onToast={showToast}
          />

          {/* Controls */}
          <div className="glass-panel p-5 sm:p-6">
            <Controls
              paletteType={paletteType}
              paletteStyle={paletteStyle}
              colorFormat={colorFormat}
              onTypeChange={handleTypeChange}
              onStyleChange={handleStyleChange}
              onFormatChange={setColorFormat}
            />
          </div>

          {/* ─── Feature Panels ─── */}

          <Section title="Extract from Image" defaultOpen={false}>
            <ImageExtractor onExtract={handleImageExtract} onToast={showToast} />
          </Section>

          <Section title="Shade & Tint Ramps" defaultOpen={false}>
            <ShadeRamp colors={colors} format={colorFormat} onToast={showToast} />
          </Section>

          <Section title="Gradient Generator" defaultOpen={false}>
            <GradientGenerator colors={colors} onToast={showToast} />
          </Section>

          <Section title="Typography Guide" defaultOpen={false}>
            <TypographyGuide activeMood={activeMood} onFontChange={setFontOverride} />
          </Section>

          <Section title="Live Preview" defaultOpen={true}>
            <LivePreview colors={colors} activeMood={activeMood} fontOverride={fontOverride} />
          </Section>
        </div>
      </main>

      {/* ─── Footer ─── */}
      <footer className="relative z-10 border-t border-border-subtle bg-surface-0/90 backdrop-blur-xl">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <p className="text-xs text-text-tertiary">
            Color Mood &mdash; 6 harmonies &middot; 4 styles &middot; 8 formats
          </p>
          <p className="text-xs text-text-tertiary">
            Built for designers who care about color
          </p>
        </div>
      </footer>

      {/* ─── Export Panel ─── */}
      <ExportPanel
        baseColor={baseColor}
        colors={colors}
        format={colorFormat}
        paletteType={paletteType}
        paletteStyle={paletteStyle}
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        onToast={showToast}
      />

      {/* ─── Toast ─── */}
      <Toast message={toastMsg} visible={toastVisible} onDone={hideToast} />
    </div>
  )
}
