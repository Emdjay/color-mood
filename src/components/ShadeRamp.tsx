import { useMemo, useCallback } from 'react'
import { type OklchColor, type ColorFormat, toHexValue, textColorFor, formatColor } from '../lib/color'
import { generateRamp, findClosestStep } from '../lib/shades'

interface Props {
  colors: OklchColor[]
  format: ColorFormat
  onToast: (msg: string) => void
}

function copyToClipboard(text: string) {
  navigator.clipboard.writeText(text)
}

export default function ShadeRamp({ colors, format, onToast }: Props) {
  const ramps = useMemo(
    () => colors.map((c) => ({ source: c, ramp: generateRamp(c), closest: -1 })).map((r) => ({
      ...r,
      closest: findClosestStep(r.source, r.ramp),
    })),
    [colors],
  )

  const handleCopy = useCallback(
    (color: OklchColor) => {
      const val = formatColor(color, format)
      copyToClipboard(val)
      onToast(`Copied ${val}`)
    },
    [format, onToast],
  )

  const handleCopyAll = useCallback(
    (ramp: OklchColor[]) => {
      const values = ramp.map((c) => formatColor(c, format))
      copyToClipboard(values.join('\n'))
      onToast(`Copied ${values.length} shades`)
    },
    [format, onToast],
  )

  return (
    <div>
      {/* Top bar */}
      <div className="flex items-center justify-between mb-3">
        <span className="text-[10px] text-text-tertiary">
          Click to copy &middot; 9 steps per swatch
        </span>
        <div className="flex items-center gap-8 text-[9px] text-text-tertiary/50 uppercase tracking-wider">
          <span>Tint</span>
          <span>Shade</span>
        </div>
      </div>

      <div className="space-y-2">
        {ramps.map((r, ri) => (
          <div key={ri} className="group">
            {/* Label row */}
            <div className="flex items-center gap-1.5 mb-1">
              <div
                className="w-2.5 h-2.5 rounded-sm flex-shrink-0"
                style={{ backgroundColor: toHexValue(r.source) }}
              />
              <span className="text-[9px] font-mono text-text-tertiary">
                {formatColor(r.source, format)}
              </span>
              <button
                onClick={() => handleCopyAll(r.ramp)}
                className="text-[8px] text-text-tertiary/40 hover:text-accent ml-auto
                           opacity-0 group-hover:opacity-100 transition-opacity"
              >
                Copy all
              </button>
            </div>

            {/* 9-step strip — uses CSS grid for guaranteed equal columns */}
            <div
              className="grid h-9 sm:h-10 mt-2"
              style={{ gridTemplateColumns: 'repeat(9, 1fr)' }}
            >
              {r.ramp.map((shade, si) => {
                const hex = toHexValue(shade)
                const isSource = si === r.closest
                return (
                  <button
                    key={si}
                    onClick={() => handleCopy(shade)}
                    className={`relative cursor-pointer group/step
                               hover:brightness-110 transition-all duration-150
                               ${si === 0 ? 'rounded-l-lg' : ''} ${si === 8 ? 'rounded-r-lg' : ''}`}
                    style={{
                      backgroundColor: hex,
                      boxShadow: isSource ? 'inset 0 0 0 2px rgba(255,255,255,0.5)' : undefined,
                    }}
                    title={formatColor(shade, format)}
                  >
                    {/* Source marker: small diamond above the cell */}
                    {isSource && (
                      <div className="absolute -top-1.5 left-1/2 -translate-x-1/2
                                      w-2 h-2 rotate-45 bg-white/70 rounded-[1px]
                                      pointer-events-none" />
                    )}
                    <span
                      className="absolute inset-0 flex items-center justify-center text-[7px]
                                 font-mono opacity-0 group-hover/step:opacity-100 transition-opacity
                                 pointer-events-none"
                      style={{ color: textColorFor(shade) }}
                    >
                      {si * 100 + 50}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
