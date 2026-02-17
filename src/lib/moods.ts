import { type OklchColor } from './color'
import { type PaletteType, type PaletteStyle } from './palettes'

export interface Mood {
  id: string
  word: string
  tagline: string // advertising context
  color: OklchColor
  paletteType: PaletteType
  paletteStyle: PaletteStyle
  // Font recommendations are looked up via MOOD_FONT_MAP[id] in typography.ts
}

/*
 * Each mood maps to a carefully chosen OKLCH base color
 * plus the harmony type + style that best evokes that emotion.
 * Rooted in color psychology used across advertising & branding.
 */
export const MOODS: Mood[] = [
  // ─── Warm & Intense ───
  {
    id: 'passionate',
    word: 'Passionate',
    tagline: 'Desire, urgency, love',
    color: { l: 0.50, c: 0.24, h: 25 },
    paletteType: 'complementary',
    paletteStyle: 'vivid',
  },
  {
    id: 'energetic',
    word: 'Energetic',
    tagline: 'Excitement, action, youth',
    color: { l: 0.79, c: 0.19, h: 70 },
    paletteType: 'triadic',
    paletteStyle: 'vivid',
  },
  {
    id: 'warm',
    word: 'Warm',
    tagline: 'Comfort, nostalgia, cozy',
    color: { l: 0.66, c: 0.14, h: 55 },
    paletteType: 'analogous',
    paletteStyle: 'default',
  },
  {
    id: 'bold',
    word: 'Bold',
    tagline: 'Power, strength, impact',
    color: { l: 0.53, c: 0.23, h: 30 },
    paletteType: 'complementary',
    paletteStyle: 'vivid',
  },
  {
    id: 'fierce',
    word: 'Fierce',
    tagline: 'Edgy, rebellious, fashion',
    color: { l: 0.58, c: 0.26, h: 335 },
    paletteType: 'split',
    paletteStyle: 'vivid',
  },

  // ─── Positive & Bright ───
  {
    id: 'joyful',
    word: 'Joyful',
    tagline: 'Happiness, celebration, fun',
    color: { l: 0.86, c: 0.17, h: 90 },
    paletteType: 'triadic',
    paletteStyle: 'default',
  },
  {
    id: 'playful',
    word: 'Playful',
    tagline: 'Fun, creative, youthful',
    color: { l: 0.70, c: 0.20, h: 340 },
    paletteType: 'tetradic',
    paletteStyle: 'default',
  },
  {
    id: 'fresh',
    word: 'Fresh',
    tagline: 'Clean, new, spring',
    color: { l: 0.82, c: 0.14, h: 160 },
    paletteType: 'analogous',
    paletteStyle: 'default',
  },
  {
    id: 'hopeful',
    word: 'Hopeful',
    tagline: 'Growth, possibility, renewal',
    color: { l: 0.76, c: 0.15, h: 135 },
    paletteType: 'analogous',
    paletteStyle: 'pastel',
  },
  {
    id: 'whimsical',
    word: 'Whimsical',
    tagline: 'Imaginative, dreamy, delightful',
    color: { l: 0.74, c: 0.17, h: 305 },
    paletteType: 'tetradic',
    paletteStyle: 'pastel',
  },

  // ─── Cool & Calm ───
  {
    id: 'serene',
    word: 'Serene',
    tagline: 'Calm, peace, wellness',
    color: { l: 0.78, c: 0.07, h: 230 },
    paletteType: 'analogous',
    paletteStyle: 'pastel',
  },
  {
    id: 'tranquil',
    word: 'Tranquil',
    tagline: 'Still, meditative, spa',
    color: { l: 0.75, c: 0.09, h: 195 },
    paletteType: 'monochromatic',
    paletteStyle: 'pastel',
  },
  {
    id: 'cool',
    word: 'Cool',
    tagline: 'Modern, tech, sleek',
    color: { l: 0.72, c: 0.08, h: 255 },
    paletteType: 'analogous',
    paletteStyle: 'default',
  },
  {
    id: 'trustworthy',
    word: 'Trustworthy',
    tagline: 'Reliable, corporate, safe',
    color: { l: 0.52, c: 0.14, h: 250 },
    paletteType: 'monochromatic',
    paletteStyle: 'default',
  },
  {
    id: 'minimal',
    word: 'Minimal',
    tagline: 'Clean, clarity, focused',
    color: { l: 0.88, c: 0.015, h: 260 },
    paletteType: 'monochromatic',
    paletteStyle: 'muted',
  },

  // ─── Deep & Rich ───
  {
    id: 'luxurious',
    word: 'Luxurious',
    tagline: 'Wealth, premium, elegance',
    color: { l: 0.40, c: 0.18, h: 310 },
    paletteType: 'split',
    paletteStyle: 'default',
  },
  {
    id: 'mysterious',
    word: 'Mysterious',
    tagline: 'Intrigue, night, allure',
    color: { l: 0.34, c: 0.16, h: 290 },
    paletteType: 'analogous',
    paletteStyle: 'default',
  },
  {
    id: 'romantic',
    word: 'Romantic',
    tagline: 'Love, tenderness, intimacy',
    color: { l: 0.71, c: 0.11, h: 350 },
    paletteType: 'analogous',
    paletteStyle: 'pastel',
  },
  {
    id: 'dramatic',
    word: 'Dramatic',
    tagline: 'Intensity, theater, contrast',
    color: { l: 0.43, c: 0.22, h: 15 },
    paletteType: 'complementary',
    paletteStyle: 'default',
  },
  {
    id: 'nostalgic',
    word: 'Nostalgic',
    tagline: 'Retro, vintage, memory',
    color: { l: 0.70, c: 0.06, h: 55 },
    paletteType: 'analogous',
    paletteStyle: 'muted',
  },

  // ─── Authority & Confidence ───
  {
    id: 'confident',
    word: 'Confident',
    tagline: 'Authority, leadership, premium',
    color: { l: 0.42, c: 0.11, h: 260 },
    paletteType: 'monochromatic',
    paletteStyle: 'default',
  },
  {
    id: 'sophisticated',
    word: 'Sophisticated',
    tagline: 'Refined, editorial, taste',
    color: { l: 0.48, c: 0.04, h: 260 },
    paletteType: 'monochromatic',
    paletteStyle: 'muted',
  },
  {
    id: 'rebellious',
    word: 'Rebellious',
    tagline: 'Counter-culture, disruptive',
    color: { l: 0.52, c: 0.22, h: 5 },
    paletteType: 'split',
    paletteStyle: 'vivid',
  },
  {
    id: 'natural',
    word: 'Natural',
    tagline: 'Organic, earth, sustainable',
    color: { l: 0.58, c: 0.12, h: 145 },
    paletteType: 'analogous',
    paletteStyle: 'muted',
  },
  {
    id: 'inviting',
    word: 'Inviting',
    tagline: 'Approachable, friendly, open',
    color: { l: 0.74, c: 0.13, h: 45 },
    paletteType: 'triadic',
    paletteStyle: 'pastel',
  },
]
