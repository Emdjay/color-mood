import { useRef, useCallback } from 'react'
import {
  type OklchColor,
  type ColorFormat,
  toHexValue,
  formatColor,
  textColorFor,
} from '../lib/color'
import { copyText } from '../lib/export'

interface Props {
  colors: OklchColor[]
  format: ColorFormat
  locked: boolean[]
  onToggleLock: (index: number) => void
  onToast: (msg: string) => void
}

export default function PaletteView({ colors, format, locked, onToggleLock, onToast }: Props) {
  const paletteRef = useRef<HTMLDivElement>(null)

  const handleCopy = useCallback(
    async (color: OklchColor) => {
      const val = formatColor(color, format)
      const ok = await copyText(val)
      if (ok) onToast(`Copied ${val}`)
    },
    [format, onToast],
  )

  return (
    <div ref={paletteRef} id="palette-export" className="palette-fade-in">
      {/* Main swatches */}
      <div className="grid grid-cols-5 gap-0 rounded-2xl overflow-hidden" style={{ height: 'clamp(240px, 48vh, 480px)' }}>
        {colors.map((color, i) => {
          const hex = toHexValue(color)
          const txtColor = textColorFor(color)
          const formatted = formatColor(color, format)
          const isLocked = locked[i]

          return (
            <div
              key={`${hex}-${i}`}
              className="swatch-container relative group flex-1
                         transition-all duration-500 ease-out"
              style={{ backgroundColor: hex }}
            >
              {/* Lock button (top-right) */}
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  onToggleLock(i)
                }}
                className={`absolute top-2.5 right-2.5 z-10 w-7 h-7 rounded-lg
                           flex items-center justify-center transition-all duration-200
                           ${isLocked
                              ? 'opacity-100 bg-black/30 backdrop-blur-sm'
                              : 'opacity-0 group-hover:opacity-70 hover:!opacity-100 bg-black/20'
                           }`}
                title={isLocked ? 'Unlock swatch' : 'Lock swatch'}
              >
                {isLocked ? (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                       stroke={txtColor} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="11" width="18" height="11" rx="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                ) : (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                       stroke={txtColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="11" width="18" height="11" rx="2" />
                    <path d="M7 11V7a5 5 0 0 1 9.9-1" />
                  </svg>
                )}
              </button>

              {/* Locked indicator (bottom-left) */}
              {isLocked && (
                <div className="absolute bottom-3 left-3 z-10">
                  <span
                    className="text-[9px] uppercase tracking-widest font-bold px-1.5 py-0.5
                               rounded bg-black/25 backdrop-blur-sm"
                    style={{ color: txtColor }}
                  >
                    Locked
                  </span>
                </div>
              )}

              {/* Clickable copy area */}
              <button
                onClick={() => handleCopy(color)}
                className="absolute inset-0 cursor-pointer focus-visible:outline-none
                           focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-inset"
                title={`Click to copy: ${formatted}`}
              >
                {/* Hover overlay */}
                <div
                  className="swatch-hover-info"
                  style={{ backgroundColor: `${hex}dd` }}
                >
                  <div
                    className="flex flex-col items-center gap-2 px-3"
                    style={{ color: txtColor }}
                  >
                    <svg
                      width="20" height="20" viewBox="0 0 24 24" fill="none"
                      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                      className="opacity-60"
                    >
                      <rect x="9" y="9" width="13" height="13" rx="2" />
                      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                    </svg>
                    <span className="font-mono text-xs sm:text-sm font-medium text-center leading-tight break-all">
                      {formatted}
                    </span>
                    <span
                      className="text-[10px] uppercase tracking-widest opacity-40 mt-1"
                      style={{ color: txtColor }}
                    >
                      Swatch {i + 1}
                    </span>
                  </div>
                </div>
              </button>
            </div>
          )
        })}
      </div>

      {/* Color values bar */}
      <div className="grid grid-cols-5 mt-0.5">
        {colors.map((color, i) => {
          const formatted = formatColor(color, format)
          const isLocked = locked[i]
          return (
            <button
              key={`val-${i}`}
              onClick={() => handleCopy(color)}
              className="text-center py-3 px-1 cursor-pointer group
                         hover:bg-white/[0.03] transition-colors rounded-b-lg"
              title={`Copy ${formatted}`}
            >
              <span className={`font-mono text-[11px] sm:text-xs transition-colors
                             break-all leading-tight flex items-center justify-center gap-1
                             ${isLocked ? 'text-text-primary' : 'text-text-secondary group-hover:text-text-primary'}`}>
                {isLocked && (
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none"
                       stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
                       className="shrink-0 opacity-50">
                    <rect x="3" y="11" width="18" height="11" rx="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                )}
                {formatted}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
