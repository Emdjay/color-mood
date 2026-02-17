import { type PaletteType, type PaletteStyle, PALETTE_TYPES, PALETTE_STYLES } from '../lib/palettes'
import { type ColorFormat, COLOR_FORMATS } from '../lib/color'

const HARMONY_DESCRIPTIONS: Record<PaletteType, string> = {
  complementary:
    'Two colors from opposite sides of the color wheel. Creates strong contrast and visual energy — great for making things stand out.',
  analogous:
    'Colors that sit next to each other on the wheel. Feels natural and harmonious, like colors you\'d see in a sunset or forest.',
  triadic:
    'Three colors evenly spaced around the wheel. Vibrant and balanced — popular in illustrations and playful designs.',
  split:
    'A color paired with the two colors on either side of its opposite. Gives you contrast without the intensity of a full complement.',
  tetradic:
    'Four colors forming a rectangle on the wheel. Rich and versatile — works well when one color dominates and the others accent.',
  monochromatic:
    'Different shades and tints of a single hue. Clean and cohesive — the safest choice when you want elegance without risk.',
}

interface Props {
  paletteType: PaletteType
  paletteStyle: PaletteStyle
  colorFormat: ColorFormat
  onTypeChange: (t: PaletteType) => void
  onStyleChange: (s: PaletteStyle) => void
  onFormatChange: (f: ColorFormat) => void
}

export default function Controls({
  paletteType,
  paletteStyle,
  colorFormat,
  onTypeChange,
  onStyleChange,
  onFormatChange,
}: Props) {
  return (
    <div className="space-y-5">
      {/* Palette Type */}
      <div>
        <label className="block text-[11px] uppercase tracking-[0.15em] text-text-tertiary font-medium mb-2.5">
          Harmony
        </label>
        <div className="flex flex-wrap gap-1.5">
          {PALETTE_TYPES.map((t) => (
            <button
              key={t.id}
              onClick={() => onTypeChange(t.id)}
              className={`control-btn ${
                paletteType === t.id ? 'control-btn-active' : 'control-btn-inactive'
              }`}
            >
              <span className="sm:hidden">{t.short}</span>
              <span className="hidden sm:inline">{t.label}</span>
            </button>
          ))}
        </div>

        {/* Description of selected harmony */}
        <p className="text-[11px] text-text-tertiary/60 mt-2.5 leading-relaxed max-w-2xl">
          <span className="text-text-secondary font-medium">
            {PALETTE_TYPES.find((t) => t.id === paletteType)?.label}
          </span>
          {' — '}
          {HARMONY_DESCRIPTIONS[paletteType]}
        </p>
      </div>

      {/* Palette Style */}
      <div>
        <label className="block text-[11px] uppercase tracking-[0.15em] text-text-tertiary font-medium mb-2.5">
          Style
        </label>
        <div className="flex flex-wrap gap-1.5">
          {PALETTE_STYLES.map((s) => (
            <button
              key={s.id}
              onClick={() => onStyleChange(s.id)}
              className={`control-btn ${
                paletteStyle === s.id ? 'control-btn-active' : 'control-btn-inactive'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Color Format */}
      <div>
        <label className="block text-[11px] uppercase tracking-[0.15em] text-text-tertiary font-medium mb-2.5">
          Format
        </label>
        <div className="flex flex-wrap gap-1.5">
          {COLOR_FORMATS.map((f) => (
            <button
              key={f.id}
              onClick={() => onFormatChange(f.id)}
              className={`control-btn ${
                colorFormat === f.id ? 'control-btn-active' : 'control-btn-inactive'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
