import { useMemo } from 'react'
import { type OklchColor, toHexValue, textColorFor } from '../lib/color'
import { MOOD_FONT_MAP, getFontType } from '../lib/typography'
import { type FontSelection } from './TypographyGuide'

interface Props {
  colors: OklchColor[]
  activeMood: string | null
  fontOverride?: FontSelection | null
}

export default function LivePreview({ colors, activeMood, fontOverride }: Props) {
  if (colors.length < 5) return null

  // Assign semantic roles to the 5 palette colors
  const bg = toHexValue(colors[0])
  const primary = toHexValue(colors[1])
  const secondary = toHexValue(colors[2])
  const accent = toHexValue(colors[3])
  const muted = toHexValue(colors[4])

  const bgText = textColorFor(colors[0])
  const primaryText = textColorFor(colors[1])
  const accentText = textColorFor(colors[3])

  // Font override from Typography Guide clicks takes priority over mood defaults
  const fonts = useMemo(() => {
    if (fontOverride) {
      return {
        heading: fontOverride.headingFamily,
        body: fontOverride.bodyFamily,
        headingName: fontOverride.headingName,
        bodyName: fontOverride.bodyName,
      }
    }

    const rec = activeMood ? MOOD_FONT_MAP[activeMood] : null
    if (!rec) return { heading: undefined, body: undefined, headingName: null, bodyName: null }

    const headingType = getFontType(rec.primaryType)
    const bodyType = getFontType(rec.secondaryType)

    return {
      heading: headingType ? `"${headingType.specimen}", serif` : undefined,
      body: bodyType ? `"${bodyType.specimen}", sans-serif` : undefined,
      headingName: headingType?.name ?? null,
      bodyName: bodyType?.name ?? null,
    }
  }, [activeMood, fontOverride])

  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        <h3 className="text-[11px] uppercase tracking-[0.15em] text-text-tertiary font-medium">
          Live Preview
        </h3>
        {fonts.headingName && (
          <span className="text-[10px] text-accent/70 italic">
            Using {fonts.headingName} + {fonts.bodyName}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        {/* ─── Card Preview ─── */}
        <div
          className="rounded-xl p-5 transition-colors duration-300"
          style={{ backgroundColor: bg, color: bgText, fontFamily: fonts.body }}
        >
          <div className="flex items-center gap-2 mb-3">
            <div
              className="w-8 h-8 rounded-lg"
              style={{ backgroundColor: accent }}
            />
            <div>
              <div
                className="text-sm font-semibold"
                style={{ fontFamily: fonts.heading }}
              >
                Card Title
              </div>
              <div className="text-[10px] opacity-50" style={{ fontFamily: fonts.body }}>
                Subtitle text
              </div>
            </div>
          </div>
          <p className="text-xs leading-relaxed opacity-70 mb-4" style={{ fontFamily: fonts.body }}>
            Preview how your palette and typography look together in a real UI card layout.
          </p>
          <div className="flex gap-2">
            <button
              className="px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"
              style={{ backgroundColor: primary, color: primaryText, fontFamily: fonts.body }}
            >
              Primary
            </button>
            <button
              className="px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors"
              style={{ borderColor: secondary, color: secondary, fontFamily: fonts.body }}
            >
              Secondary
            </button>
          </div>
        </div>

        {/* ─── Typography Preview ─── */}
        <div
          className="rounded-xl p-5 transition-colors duration-300"
          style={{ backgroundColor: muted, color: textColorFor(colors[4]) }}
        >
          <div
            className="text-xl font-bold mb-1 transition-colors duration-300"
            style={{ color: primary, fontFamily: fonts.heading }}
          >
            Heading
          </div>
          <div
            className="text-sm font-medium mb-3 transition-colors duration-300"
            style={{ color: secondary, fontFamily: fonts.heading }}
          >
            Subheading with secondary
          </div>
          <p
            className="text-xs leading-relaxed opacity-70 mb-3"
            style={{ fontFamily: fonts.body }}
          >
            Body text shows readable contrast. Good typography uses a hierarchy of sizes, weights, and colors to guide the eye through content naturally.
          </p>
          <div className="flex flex-wrap gap-1.5">
            <span
              className="text-[10px] px-2 py-0.5 rounded-full font-medium"
              style={{ backgroundColor: accent, color: accentText, fontFamily: fonts.body }}
            >
              Tag One
            </span>
            <span
              className="text-[10px] px-2 py-0.5 rounded-full font-medium"
              style={{ backgroundColor: primary, color: primaryText, fontFamily: fonts.body }}
            >
              Tag Two
            </span>
            <span
              className="text-[10px] px-2 py-0.5 rounded-full border font-medium"
              style={{ borderColor: secondary, color: secondary, fontFamily: fonts.body }}
            >
              Tag Three
            </span>
          </div>
        </div>

        {/* ─── Gradient + Shapes Preview ─── */}
        <div className="rounded-xl overflow-hidden transition-colors duration-300"
             style={{ backgroundColor: bg }}>
          {/* Gradient strip */}
          <div
            className="h-16 w-full"
            style={{
              background: `linear-gradient(135deg, ${bg}, ${primary}, ${secondary}, ${accent}, ${muted})`,
            }}
          />
          {/* Shapes composition */}
          <div className="p-5 relative" style={{ minHeight: 120 }}>
            <div
              className="absolute w-20 h-20 rounded-full opacity-40 -top-2 left-4"
              style={{ backgroundColor: primary }}
            />
            <div
              className="absolute w-14 h-14 rounded-lg opacity-50 top-6 left-16 rotate-12"
              style={{ backgroundColor: accent }}
            />
            <div
              className="absolute w-10 h-10 rounded-full opacity-35 top-2 right-6"
              style={{ backgroundColor: secondary }}
            />
            <div
              className="absolute w-16 h-3 rounded-full opacity-30 bottom-6 left-8"
              style={{ backgroundColor: muted }}
            />
            {/* Brand name specimen */}
            <div className="relative z-10 flex flex-col items-end gap-1.5 pt-1">
              <span
                className="text-base opacity-60"
                style={{ color: bgText, fontFamily: fonts.heading }}
              >
                Brand Name
              </span>
              <span
                className="text-[10px] opacity-40"
                style={{ color: bgText, fontFamily: fonts.body }}
              >
                tagline goes here
              </span>
              <span className="text-[9px] font-mono opacity-30" style={{ color: bgText }}>
                gradient + shapes
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
