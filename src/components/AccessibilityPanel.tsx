import { useMemo } from 'react'
import { type OklchColor } from '../lib/color'
import { analyzeContrast, type ContrastPair } from '../lib/accessibility'

interface Props {
  colors: OklchColor[]
}

const gradeColors: Record<string, string> = {
  AAA: '#34d399',
  AA: '#a3e635',
  'AA Large': '#fbbf24',
  Fail: '#f87171',
}

export default function AccessibilityPanel({ colors }: Props) {
  const pairs = useMemo(() => analyzeContrast(colors), [colors])

  const passing = pairs.filter((p) => p.grade !== 'Fail')
  const passRate = pairs.length > 0 ? Math.round((passing.length / pairs.length) * 100) : 0

  return (
    <div>
      {/* Summary bar */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <h3 className="text-[11px] uppercase tracking-[0.15em] text-text-tertiary font-medium">
            Accessibility
          </h3>
          <span className="text-xs text-text-secondary">
            WCAG 2.1 contrast ratios
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-16 h-1.5 rounded-full bg-surface-3 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${passRate}%`,
                backgroundColor: passRate >= 70 ? '#34d399' : passRate >= 40 ? '#fbbf24' : '#f87171',
              }}
            />
          </div>
          <span className="text-xs font-mono text-text-secondary">
            {passing.length}/{pairs.length} pass
          </span>
        </div>
      </div>

      {/* Pairs grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
        {pairs.map((pair, idx) => (
          <PairCard key={idx} pair={pair} />
        ))}
      </div>
    </div>
  )
}

function PairCard({ pair }: { pair: ContrastPair }) {
  return (
    <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-surface-2/50 border border-border-subtle">
      {/* Color swatches */}
      <div className="flex items-center -space-x-1.5 shrink-0">
        <div
          className="w-7 h-7 rounded-lg border-2 border-surface-1"
          style={{ backgroundColor: pair.hexA }}
        />
        <div
          className="w-7 h-7 rounded-lg border-2 border-surface-1"
          style={{ backgroundColor: pair.hexB }}
        />
      </div>

      {/* Text preview */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] text-text-tertiary font-mono">
            {pair.i + 1}–{pair.j + 1}
          </span>
          <span className="text-xs font-mono text-text-secondary">
            {pair.ratio.toFixed(1)}:1
          </span>
        </div>
        {/* Live text preview: color A text on color B bg */}
        <div className="flex gap-1 mt-0.5">
          <span
            className="text-[9px] font-bold px-1 rounded"
            style={{ backgroundColor: pair.hexB, color: pair.hexA }}
          >
            Aa
          </span>
          <span
            className="text-[9px] font-bold px-1 rounded"
            style={{ backgroundColor: pair.hexA, color: pair.hexB }}
          >
            Aa
          </span>
        </div>
      </div>

      {/* Grade badge */}
      <span
        className="text-[10px] font-bold font-mono px-2 py-0.5 rounded-md shrink-0"
        style={{
          color: gradeColors[pair.grade],
          backgroundColor: `${gradeColors[pair.grade]}15`,
        }}
      >
        {pair.grade}
      </span>
    </div>
  )
}
