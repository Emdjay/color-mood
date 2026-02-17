import { useState, useMemo } from 'react'
import {
  FONT_TYPES,
  FONT_PAIRINGS,
  MOOD_FONT_MAP,
  getFontType,
  getFontPairing,
  type FontType,
  type FontPairing,
  type MoodFontRec,
} from '../lib/typography'

export interface FontSelection {
  headingFamily: string
  bodyFamily: string
  headingName: string
  bodyName: string
}

interface Props {
  activeMood: string | null
  onFontChange?: (fonts: FontSelection | null) => void
}

export default function TypographyGuide({ activeMood, onFontChange }: Props) {
  const [selectedType, setSelectedType] = useState<string | null>(null)
  const [selectedPairingId, setSelectedPairingId] = useState<string | null>(null)

  const moodRec: MoodFontRec | null = activeMood ? MOOD_FONT_MAP[activeMood] ?? null : null

  // When a mood is active, surface its recommended pairing
  const highlightedPairing = useMemo(() => {
    if (!moodRec) return null
    return getFontPairing(moodRec.pairing) ?? null
  }, [moodRec])

  // Pairings to show: if a type is selected, show its pairings; otherwise show mood pairing or all
  const visiblePairings = useMemo(() => {
    if (selectedType) {
      return FONT_PAIRINGS.filter(
        (p) => p.headingType === selectedType || p.bodyType === selectedType,
      )
    }
    if (highlightedPairing) {
      return [highlightedPairing, ...FONT_PAIRINGS.filter((p) => p.id !== highlightedPairing.id)]
    }
    return FONT_PAIRINGS
  }, [selectedType, highlightedPairing])

  // Notify parent when a pairing is selected so LivePreview can update
  const selectPairing = (pairing: FontPairing | null) => {
    if (!pairing) {
      setSelectedPairingId(null)
      onFontChange?.(null)
      return
    }
    setSelectedPairingId(pairing.id)
    const h = getFontType(pairing.headingType)
    const b = getFontType(pairing.bodyType)
    if (h && b) {
      onFontChange?.({
        headingFamily: `"${h.specimen}", serif`,
        bodyFamily: `"${b.specimen}", sans-serif`,
        headingName: h.name,
        bodyName: b.name,
      })
    }
  }

  // When a font type card is clicked, auto-select its first pairing
  const handleTypeClick = (typeId: string) => {
    const wasSelected = selectedType === typeId
    setSelectedType(wasSelected ? null : typeId)
    if (wasSelected) {
      selectPairing(null)
    } else {
      const firstPairing = FONT_PAIRINGS.find(
        (p) => p.headingType === typeId || p.bodyType === typeId,
      )
      selectPairing(firstPairing ?? null)
    }
  }

  return (
    <div>
      {/* ─── Mood Recommendation Banner ─── */}
      {moodRec && (
        <MoodBanner rec={moodRec} moodId={activeMood!} />
      )}

      {/* ─── Font Type Grid ─── */}
      <div className="mb-5">
        <div className="flex items-center gap-3 mb-3">
          <h3 className="text-[11px] uppercase tracking-[0.15em] text-text-tertiary font-medium">
            Font Types
          </h3>
          <span className="text-[10px] text-text-tertiary/60 italic">
            click to see pairings
          </span>
          {selectedType && (
            <button
              onClick={() => { setSelectedType(null); selectPairing(null) }}
              className="text-[10px] text-accent hover:text-accent-hover ml-auto"
            >
              show all
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
          {FONT_TYPES.map((ft) => {
            const isRecommended = moodRec
              ? ft.id === moodRec.primaryType || ft.id === moodRec.secondaryType
              : false
            const isSelected = selectedType === ft.id

            return (
              <FontTypeCard
                key={ft.id}
                type={ft}
                isSelected={isSelected}
                isRecommended={isRecommended}
                onClick={() => handleTypeClick(ft.id)}
              />
            )
          })}
        </div>
      </div>

      {/* ─── Pairings ─── */}
      <div>
        <h3 className="text-[11px] uppercase tracking-[0.15em] text-text-tertiary font-medium mb-3">
          {selectedType
            ? `Pairings with ${getFontType(selectedType)?.name}`
            : moodRec
              ? 'Recommended Pairing'
              : 'Curated Pairings'}
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {visiblePairings.slice(0, selectedType ? 6 : moodRec ? 4 : 6).map((pairing) => (
            <PairingCard
              key={pairing.id}
              pairing={pairing}
              isHighlighted={highlightedPairing?.id === pairing.id}
              isSelected={selectedPairingId === pairing.id}
              onClick={() => selectPairing(selectedPairingId === pairing.id ? null : pairing)}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

/* ─── Mood Recommendation Banner ─── */
function MoodBanner({ rec, moodId }: { rec: MoodFontRec; moodId: string }) {
  const primary = getFontType(rec.primaryType)
  const secondary = getFontType(rec.secondaryType)
  if (!primary || !secondary) return null

  return (
    <div className="mb-5 p-4 rounded-xl bg-accent/[0.06] border border-accent/20">
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 rounded-lg bg-accent/20 flex items-center justify-center shrink-0 mt-0.5">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
               strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-accent">
            <path d="M12 2L2 7l10 5 10-5-10-5z" />
            <path d="M2 17l10 5 10-5" />
            <path d="M2 12l10 5 10-5" />
          </svg>
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-medium text-text-primary mb-1">
            For <span className="capitalize text-accent">{moodId}</span> moods
          </div>
          <div className="text-xs text-text-secondary leading-relaxed mb-2">
            {rec.note}
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="text-[10px] px-2 py-0.5 rounded-md bg-white/[0.06] border border-border-subtle text-text-primary font-medium"
                  style={{ fontFamily: `"${primary.specimen}", serif` }}>
              {primary.name}
            </span>
            <span className="text-text-tertiary text-[10px] self-center">+</span>
            <span className="text-[10px] px-2 py-0.5 rounded-md bg-white/[0.06] border border-border-subtle text-text-primary font-medium"
                  style={{ fontFamily: `"${secondary.specimen}", sans-serif` }}>
              {secondary.name}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ─── Font Type Card ─── */
function FontTypeCard({
  type,
  isSelected,
  isRecommended,
  onClick,
}: {
  type: FontType
  isSelected: boolean
  isRecommended: boolean
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className={`
        text-left p-3.5 rounded-xl border transition-all duration-200 cursor-pointer group
        ${isSelected
          ? 'bg-white/[0.08] border-border-strong'
          : isRecommended
            ? 'bg-accent/[0.04] border-accent/25 hover:border-accent/40'
            : 'bg-surface-2/40 border-border-subtle hover:border-border hover:bg-surface-2/60'
        }
      `}
    >
      {/* Recommended badge */}
      {isRecommended && !isSelected && (
        <span className="text-[8px] uppercase tracking-widest text-accent font-bold mb-1 block">
          Recommended
        </span>
      )}

      {/* Specimen preview */}
      <div
        className="text-xl sm:text-2xl leading-tight text-text-primary mb-2 truncate transition-colors"
        style={{
          fontFamily: `"${type.specimen}", serif`,
          fontWeight: type.specimenWeight,
        }}
      >
        Aa
      </div>

      {/* Type name */}
      <div className="text-xs font-medium text-text-primary mb-1 leading-tight">
        {type.name}
      </div>

      {/* Emotional keywords */}
      <div className="flex flex-wrap gap-1 mt-1.5">
        {type.emotionalKeywords.slice(0, 3).map((kw) => (
          <span
            key={kw}
            className="text-[9px] px-1.5 py-0.5 rounded bg-white/[0.04] text-text-tertiary"
          >
            {kw}
          </span>
        ))}
      </div>
    </button>
  )
}

/* ─── Pairing Card ─── */
function PairingCard({
  pairing,
  isHighlighted,
  isSelected,
  onClick,
}: {
  pairing: FontPairing
  isHighlighted: boolean
  isSelected: boolean
  onClick: () => void
}) {
  const headingType = getFontType(pairing.headingType)
  const bodyType = getFontType(pairing.bodyType)
  if (!headingType || !bodyType) return null

  return (
    <div
      onClick={onClick}
      className={`
        rounded-xl border overflow-hidden transition-all duration-200 cursor-pointer
        ${isSelected
          ? 'border-accent/50 bg-accent/[0.08] ring-1 ring-accent/30'
          : isHighlighted
            ? 'border-accent/30 bg-accent/[0.04] hover:border-accent/40'
            : 'border-border-subtle bg-surface-2/30 hover:border-border hover:bg-surface-2/50'
        }
      `}
    >
      {/* Live type specimen */}
      <div className="p-4 pb-3 border-b border-border-subtle">
        {isHighlighted && (
          <span className="text-[8px] uppercase tracking-widest text-accent font-bold mb-2 block">
            Best match
          </span>
        )}
        <div
          className="text-lg sm:text-xl leading-tight text-text-primary mb-1.5"
          style={{
            fontFamily: `"${headingType.specimen}", serif`,
            fontWeight: headingType.specimenWeight,
          }}
        >
          The Quick Brown Fox
        </div>
        <div
          className="text-xs sm:text-sm leading-relaxed text-text-secondary"
          style={{
            fontFamily: `"${bodyType.specimen}", sans-serif`,
            fontWeight: bodyType.specimenWeight,
          }}
        >
          Jumps over the lazy dog while exploring the boundaries of creative expression and visual harmony.
        </div>
      </div>

      {/* Meta */}
      <div className="px-4 py-3">
        <div className="text-xs font-medium text-text-primary mb-0.5">
          {pairing.name}
        </div>
        <div className="text-[10px] text-text-tertiary mb-2">
          {headingType.name} + {bodyType.name}
        </div>
        <div className="text-[10px] text-text-secondary leading-relaxed italic">
          {pairing.mood}
        </div>
        <div className="text-[9px] text-text-tertiary mt-1.5">
          {pairing.useCase}
        </div>
      </div>
    </div>
  )
}
