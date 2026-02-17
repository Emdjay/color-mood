import { type OklchColor, type ColorFormat } from '../lib/color'
import {
  copyText,
  formatPaletteText,
  toCssVariables,
  toJsonExport,
  downloadPng,
  downloadSvg,
  downloadCss,
  downloadJson,
  downloadAse,
  generateShareUrl,
} from '../lib/export'
import { type PaletteType } from '../lib/palettes'
import { type PaletteStyle } from '../lib/palettes'

interface Props {
  baseColor: OklchColor
  colors: OklchColor[]
  format: ColorFormat
  paletteType: PaletteType
  paletteStyle: PaletteStyle
  open: boolean
  onClose: () => void
  onToast: (msg: string) => void
}

interface ExportAction {
  icon: React.ReactNode
  label: string
  sub: string
  action: () => void
}

export default function ExportPanel({
  baseColor,
  colors,
  format,
  paletteType,
  paletteStyle,
  open,
  onClose,
  onToast,
}: Props) {
  if (!open) return null

  const actions: ExportAction[] = [
    {
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="9" y="9" width="13" height="13" rx="2" />
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
        </svg>
      ),
      label: 'Copy All Colors',
      sub: `${format.toUpperCase()} values`,
      action: async () => {
        await copyText(formatPaletteText(colors, format))
        onToast('All colors copied')
      },
    },
    {
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
          <polyline points="14 2 14 8 20 8" />
        </svg>
      ),
      label: 'Copy CSS Variables',
      sub: 'Ready for stylesheets',
      action: async () => {
        await copyText(toCssVariables(colors, format))
        onToast('CSS copied')
      },
    },
    {
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M16 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8l-5-5z" />
          <path d="M15 3v5h5" />
        </svg>
      ),
      label: 'Copy JSON',
      sub: 'Structured data',
      action: async () => {
        await copyText(toJsonExport(colors, format))
        onToast('JSON copied')
      },
    },
    {
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="7 10 12 15 17 10" />
          <line x1="12" y1="15" x2="12" y2="3" />
        </svg>
      ),
      label: 'Download PNG',
      sub: 'High-res image (3x)',
      action: async () => {
        const el = document.getElementById('palette-export')
        if (el) {
          await downloadPng(el)
          onToast('PNG downloaded')
        }
      },
    },
    {
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="7 10 12 15 17 10" />
          <line x1="12" y1="15" x2="12" y2="3" />
        </svg>
      ),
      label: 'Download SVG',
      sub: 'Scalable vector',
      action: async () => {
        const el = document.getElementById('palette-export')
        if (el) {
          await downloadSvg(el)
          onToast('SVG downloaded')
        }
      },
    },
    {
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="7 10 12 15 17 10" />
          <line x1="12" y1="15" x2="12" y2="3" />
        </svg>
      ),
      label: 'Download CSS',
      sub: '.css file',
      action: () => {
        downloadCss(colors, format)
        onToast('CSS downloaded')
      },
    },
    {
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="7 10 12 15 17 10" />
          <line x1="12" y1="15" x2="12" y2="3" />
        </svg>
      ),
      label: 'Download JSON',
      sub: '.json file',
      action: () => {
        downloadJson(colors, format)
        onToast('JSON downloaded')
      },
    },
    {
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="2" width="20" height="20" rx="3" />
          <circle cx="8" cy="8" r="2.5" />
          <circle cx="16" cy="8" r="2.5" />
          <circle cx="8" cy="16" r="2.5" />
          <circle cx="16" cy="16" r="2.5" />
        </svg>
      ),
      label: 'Download ASE',
      sub: 'Adobe Swatch Exchange — Photoshop, Illustrator',
      action: () => {
        downloadAse(colors)
        onToast('ASE swatch file downloaded')
      },
    },
    {
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="18" cy="5" r="3" />
          <circle cx="6" cy="12" r="3" />
          <circle cx="18" cy="19" r="3" />
          <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
          <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
        </svg>
      ),
      label: 'Copy Share Link',
      sub: 'Shareable URL',
      action: async () => {
        const url = generateShareUrl(baseColor, paletteType, paletteStyle, format)
        await copyText(url)
        onToast('Link copied')
      },
    },
  ]

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="fixed right-0 top-0 bottom-0 w-full max-w-sm z-50
                      bg-surface-1 border-l border-border-subtle
                      overflow-y-auto no-scrollbar
                      animate-[slideIn_0.3s_cubic-bezier(0.16,1,0.3,1)]">
        <style>{`
          @keyframes slideIn {
            from { transform: translateX(100%); }
            to { transform: translateX(0); }
          }
        `}</style>

        {/* Header */}
        <div className="sticky top-0 bg-surface-1/90 backdrop-blur-xl z-10 border-b border-border-subtle">
          <div className="flex items-center justify-between px-6 py-4">
            <h2 className="text-lg font-display font-semibold text-text-primary">
              Export Palette
            </h2>
            <button
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center rounded-lg
                         text-text-secondary hover:text-text-primary hover:bg-white/[0.06]
                         transition-colors"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                   strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        </div>

        {/* Actions */}
        <div className="p-4 space-y-1.5">
          {actions.map((a, i) => (
            <button
              key={i}
              onClick={a.action}
              className="w-full flex items-center gap-4 px-4 py-3.5 rounded-xl
                         text-left hover:bg-white/[0.04] transition-colors group"
            >
              <div className="w-10 h-10 rounded-lg bg-surface-2 border border-border-subtle
                            flex items-center justify-center text-text-secondary
                            group-hover:text-accent group-hover:border-accent/20 transition-colors">
                {a.icon}
              </div>
              <div>
                <div className="text-sm font-medium text-text-primary">{a.label}</div>
                <div className="text-xs text-text-tertiary mt-0.5">{a.sub}</div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </>
  )
}
