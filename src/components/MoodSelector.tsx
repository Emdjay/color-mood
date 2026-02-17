import { MOODS, type Mood } from '../lib/moods'
import { toHexValue, textColorFor } from '../lib/color'

interface Props {
  activeMood: string | null
  onSelect: (mood: Mood) => void
}

export default function MoodSelector({ activeMood, onSelect }: Props) {
  return (
    <div>
      <div className="flex items-center gap-3 mb-3">
        <label className="text-[11px] uppercase tracking-[0.15em] text-text-tertiary font-medium">
          Mood
        </label>
        <span className="text-[10px] text-text-tertiary/60 italic">
          click a feeling to generate its palette
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        {MOODS.map((mood) => {
          const hex = toHexValue(mood.color)
          const isActive = activeMood === mood.id
          const txtOnChip = textColorFor(mood.color)

          return (
            <button
              key={mood.id}
              onClick={() => onSelect(mood)}
              title={mood.tagline}
              className={`
                group relative px-3.5 py-2 rounded-xl text-sm font-medium font-body
                transition-all duration-300 ease-out cursor-pointer select-none
                border
                ${isActive
                  ? 'scale-[1.02] shadow-lg shadow-black/20'
                  : 'hover:scale-[1.02] hover:shadow-md hover:shadow-black/10'
                }
              `}
              style={
                isActive
                  ? {
                      backgroundColor: hex,
                      color: txtOnChip,
                      borderColor: `${hex}60`,
                    }
                  : {
                      backgroundColor: 'transparent',
                      borderColor: `${hex}30`,
                      color: hex,
                    }
              }
              onMouseEnter={(e) => {
                if (!isActive) {
                  const el = e.currentTarget
                  el.style.backgroundColor = `${hex}18`
                  el.style.borderColor = `${hex}50`
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  const el = e.currentTarget
                  el.style.backgroundColor = 'transparent'
                  el.style.borderColor = `${hex}30`
                }
              }}
            >
              {/* Colored dot indicator */}
              <span className="inline-flex items-center gap-2">
                <span
                  className={`w-2 h-2 rounded-full shrink-0 transition-transform duration-300
                    ${isActive ? 'scale-110' : 'group-hover:scale-110'}`}
                  style={{ backgroundColor: hex }}
                />
                {mood.word}
              </span>

              {/* Tagline tooltip on hover */}
              <span
                className="absolute -top-9 left-1/2 -translate-x-1/2 px-2.5 py-1
                           bg-surface-0 border border-border-subtle rounded-lg
                           text-[10px] text-text-secondary whitespace-nowrap
                           opacity-0 group-hover:opacity-100 transition-opacity duration-200
                           pointer-events-none z-10 shadow-xl"
              >
                {mood.tagline}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
