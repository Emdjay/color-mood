import { useMemo } from 'react'
import { type OklchColor, toHexValue, normHue } from '../lib/color'
import { analyzeHarmony, type HarmonyScore } from '../lib/harmony'

interface Props {
  colors: OklchColor[]
}

function ScoreBar({ label, value }: { label: string; value: number }) {
  const barColor =
    value >= 80 ? '#4ade80' : value >= 60 ? '#facc15' : value >= 40 ? '#fb923c' : '#f87171'

  return (
    <div className="flex items-center gap-3">
      <span className="text-[10px] text-text-tertiary w-24 text-right flex-shrink-0">
        {label}
      </span>
      <div className="flex-1 h-2 rounded-full bg-white/[0.06] overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700 ease-out"
          style={{ width: `${value}%`, backgroundColor: barColor }}
        />
      </div>
      <span className="text-xs font-mono text-text-secondary w-8">{value}</span>
    </div>
  )
}

function HueWheel({ colors }: { colors: OklchColor[] }) {
  const size = 100
  const cx = size / 2
  const cy = size / 2
  const r = 38

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {/* Hue ring background */}
      <circle
        cx={cx} cy={cy} r={r}
        fill="none"
        stroke="rgba(255,255,255,0.06)"
        strokeWidth="8"
      />

      {/* Hue segments for each color */}
      {colors.map((c, i) => {
        const angle = (normHue(c.h) - 90) * (Math.PI / 180)
        const x = cx + Math.cos(angle) * r
        const y = cy + Math.sin(angle) * r

        return (
          <g key={i}>
            {/* Line from center to position */}
            <line
              x1={cx} y1={cy} x2={x} y2={y}
              stroke={toHexValue(c)}
              strokeWidth="1"
              opacity="0.3"
            />
            {/* Dot on the ring */}
            <circle
              cx={x} cy={y} r={5}
              fill={toHexValue(c)}
              stroke="rgba(255,255,255,0.3)"
              strokeWidth="1.5"
            />
          </g>
        )
      })}

      {/* Center dot */}
      <circle cx={cx} cy={cy} r={2} fill="rgba(255,255,255,0.15)" />
    </svg>
  )
}

function LightnessBar({ colors }: { colors: OklchColor[] }) {
  return (
    <div className="relative h-3 rounded-full bg-gradient-to-r from-black via-gray-500 to-white overflow-visible">
      {colors.map((c, i) => (
        <div
          key={i}
          className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full border-2
                     border-white/40 transition-all duration-500"
          style={{
            left: `${c.l * 100}%`,
            backgroundColor: toHexValue(c),
            transform: 'translate(-50%, -50%)',
          }}
        />
      ))}
    </div>
  )
}

export default function HarmonyMeter({ colors }: Props) {
  const score: HarmonyScore = useMemo(() => analyzeHarmony(colors), [colors])

  const overallColor =
    score.overall >= 80
      ? 'text-green-400'
      : score.overall >= 60
        ? 'text-yellow-400'
        : score.overall >= 40
          ? 'text-orange-400'
          : 'text-red-400'

  return (
    <div>
      <h3 className="text-[11px] uppercase tracking-[0.15em] text-text-tertiary font-medium mb-4">
        Palette Harmony
      </h3>

      <div className="grid grid-cols-1 lg:grid-cols-[auto_1fr] gap-6 items-start">
        {/* Left: overall score + hue wheel */}
        <div className="flex flex-col items-center gap-3">
          {/* Score display */}
          <div className="text-center">
            <div className={`text-4xl font-display font-bold ${overallColor} transition-colors duration-500`}>
              {score.overall}
            </div>
            <div className={`text-sm font-medium ${overallColor} transition-colors duration-500`}>
              {score.label}
            </div>
          </div>

          {/* Hue wheel */}
          <HueWheel colors={colors} />

          <span className="text-[9px] text-text-tertiary/50">Hue distribution</span>
        </div>

        {/* Right: metric bars + lightness visualization */}
        <div className="flex flex-col gap-4">
          <div className="space-y-2.5">
            <ScoreBar label="Hue Spread" value={score.hueDistribution} />
            <ScoreBar label="Lightness" value={score.lightnessSpread} />
            <ScoreBar label="Chroma" value={score.chromaBalance} />
          </div>

          {/* Lightness distribution */}
          <div>
            <span className="text-[9px] text-text-tertiary/50 block mb-2">
              Lightness distribution
            </span>
            <LightnessBar colors={colors} />
          </div>

          {/* Tips */}
          <div className="text-[10px] text-text-tertiary/60 space-y-1">
            {score.lightnessSpread < 50 && (
              <p>Tip: More lightness contrast would improve readability.</p>
            )}
            {score.hueDistribution < 50 && (
              <p>Tip: Hues are unevenly distributed &mdash; try a different palette type.</p>
            )}
            {score.chromaBalance < 50 && (
              <p>Tip: Add some chroma variation for visual interest.</p>
            )}
            {score.overall >= 80 && (
              <p>This palette has excellent balance and contrast.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
