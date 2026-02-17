/*
 * Typography psychology data — font type classifications,
 * emotional associations, advertising use cases, and curated pairings.
 */

/* ─── Font Type Classification ─── */
export interface FontType {
  id: string
  name: string
  specimen: string        // Google Font family name for rendering
  specimenWeight: number  // weight to load
  emotionalKeywords: string[]
  evokes: string          // one-line emotional summary
  useFor: string          // advertising context
  description: string     // educational blurb
  pairsWith: string[]     // IDs of complementary types
}

export const FONT_TYPES: FontType[] = [
  {
    id: 'old-style-serif',
    name: 'Old Style Serif',
    specimen: 'Cormorant Garamond',
    specimenWeight: 500,
    emotionalKeywords: ['traditional', 'refined', 'scholarly', 'heritage', 'timeless'],
    evokes: 'Trust through tradition — age, authority, and quiet elegance',
    useFor: 'Publishing, law firms, heritage brands, wine labels, literary magazines',
    description: 'Rooted in Renaissance calligraphy. Low stroke contrast, angled stress, and bracketed serifs create warmth and readability. These faces carry centuries of credibility.',
    pairsWith: ['neo-grotesque', 'humanist-sans', 'geometric-sans'],
  },
  {
    id: 'transitional-serif',
    name: 'Transitional Serif',
    specimen: 'Libre Baskerville',
    specimenWeight: 400,
    emotionalKeywords: ['trustworthy', 'professional', 'established', 'balanced', 'dignified'],
    evokes: 'Professional confidence — the safe, smart choice',
    useFor: 'Corporate reports, editorial, finance, government, healthcare',
    description: 'The bridge between old and modern. Sharper contrast than Old Style, more vertical stress. Baskerville and its peers feel intelligent without being flashy — proven to increase perceived truthfulness.',
    pairsWith: ['geometric-sans', 'neo-grotesque', 'monospace'],
  },
  {
    id: 'didone',
    name: 'Modern / Didone',
    specimen: 'Playfair Display',
    specimenWeight: 700,
    emotionalKeywords: ['luxury', 'fashion', 'editorial', 'elegant', 'dramatic'],
    evokes: 'High fashion drama — thin hairlines meet thick strokes for maximum glamour',
    useFor: 'Fashion brands, luxury goods, magazine covers, beauty, high-end real estate',
    description: 'Extreme stroke contrast with unbracketed hairline serifs. Born in the late 18th century, perfected by Bodoni and Didot. The typeface of Vogue, Harper\'s Bazaar, and every luxury brand that wants to feel expensive.',
    pairsWith: ['geometric-sans', 'humanist-sans', 'neo-grotesque'],
  },
  {
    id: 'slab-serif',
    name: 'Slab Serif',
    specimen: 'Roboto Slab',
    specimenWeight: 600,
    emotionalKeywords: ['strong', 'confident', 'industrial', 'bold', 'grounded'],
    evokes: 'Solid and dependable — built like a machine, reads like a billboard',
    useFor: 'Tech startups, construction, sports brands, outdoor, headlines',
    description: 'Block-like serifs with minimal or no bracketing. Born in the industrial revolution for advertising posters. Demands attention and conveys mechanical strength. Works brilliantly at large sizes.',
    pairsWith: ['humanist-sans', 'neo-grotesque', 'geometric-sans'],
  },
  {
    id: 'geometric-sans',
    name: 'Geometric Sans',
    specimen: 'Outfit',
    specimenWeight: 500,
    emotionalKeywords: ['modern', 'minimal', 'futuristic', 'tech', 'clean'],
    evokes: 'Precision and progress — built from circles and straight lines',
    useFor: 'Tech companies, startups, architecture, automotive, digital products',
    description: 'Constructed from geometric shapes — perfect circles for the \'o\', mathematically even strokes. Futura is the archetype. These fonts feel engineered, forward-thinking, and effortlessly modern.',
    pairsWith: ['didone', 'old-style-serif', 'transitional-serif', 'slab-serif'],
  },
  {
    id: 'humanist-sans',
    name: 'Humanist Sans',
    specimen: 'Source Sans 3',
    specimenWeight: 400,
    emotionalKeywords: ['friendly', 'warm', 'approachable', 'natural', 'readable'],
    evokes: 'Human and inviting — warmth of hand-drawn with clarity of sans-serif',
    useFor: 'Education, healthcare, non-profits, food brands, children\'s products',
    description: 'Based on human handwriting proportions — open apertures, varied stroke widths, calligraphic influence. The most readable sans-serifs. They feel personal without being casual.',
    pairsWith: ['didone', 'slab-serif', 'old-style-serif', 'display'],
  },
  {
    id: 'neo-grotesque',
    name: 'Neo-Grotesque',
    specimen: 'DM Sans',
    specimenWeight: 400,
    emotionalKeywords: ['neutral', 'clean', 'corporate', 'universal', 'systematic'],
    evokes: 'Invisible professionalism — the default of serious design',
    useFor: 'Corporate identity, UI/UX, international brands, signage, systems',
    description: 'Helvetica\'s family. Uniform stroke widths, closed apertures, minimal personality. These fonts disappear into the content — which is exactly the point. When the message matters more than the medium.',
    pairsWith: ['old-style-serif', 'transitional-serif', 'didone', 'slab-serif'],
  },
  {
    id: 'script',
    name: 'Script / Calligraphic',
    specimen: 'Dancing Script',
    specimenWeight: 600,
    emotionalKeywords: ['personal', 'romantic', 'creative', 'elegant', 'handcrafted'],
    evokes: 'Intimate and expressive — the feeling of a handwritten letter',
    useFor: 'Wedding invitations, beauty brands, restaurants, greeting cards, artisan products',
    description: 'Mimics fluid handwriting or formal calligraphy. Connected or semi-connected letterforms create flow and movement. Use sparingly — headlines only. Script at small sizes is a readability disaster.',
    pairsWith: ['geometric-sans', 'neo-grotesque', 'humanist-sans'],
  },
  {
    id: 'display',
    name: 'Display / Decorative',
    specimen: 'Righteous',
    specimenWeight: 400,
    emotionalKeywords: ['attention', 'playful', 'unique', 'expressive', 'bold'],
    evokes: 'Stop and look — personality turned up to maximum',
    useFor: 'Posters, album covers, game titles, event branding, packaging, social media',
    description: 'Designed for impact, not paragraphs. Exaggerated features, unusual proportions, deliberate rule-breaking. Each display face has a specific personality. Choose one that matches your brand\'s voice, not just its aesthetic.',
    pairsWith: ['humanist-sans', 'neo-grotesque', 'geometric-sans'],
  },
  {
    id: 'monospace',
    name: 'Monospace',
    specimen: 'JetBrains Mono',
    specimenWeight: 400,
    emotionalKeywords: ['technical', 'precise', 'systematic', 'code', 'retro-tech'],
    evokes: 'Methodical and exact — the voice of data, code, and systems',
    useFor: 'Developer tools, fintech, data dashboards, tech documentation, brutalist design',
    description: 'Equal-width characters create a rigid grid. Originally designed for typewriters and terminals. Now used intentionally to convey technical precision or retro-tech aesthetics. Surprisingly effective as a design element in moderation.',
    pairsWith: ['transitional-serif', 'geometric-sans', 'humanist-sans'],
  },
]

/* ─── Curated Pairings ─── */
export interface FontPairing {
  id: string
  name: string
  headingType: string   // FontType.id
  bodyType: string      // FontType.id
  mood: string          // what this combo evokes
  useCase: string       // advertising context
}

export const FONT_PAIRINGS: FontPairing[] = [
  {
    id: 'luxury-editorial',
    name: 'Luxury Editorial',
    headingType: 'didone',
    bodyType: 'geometric-sans',
    mood: 'Sophisticated, high-end, aspirational',
    useCase: 'Fashion magazines, luxury brands, premium real estate',
  },
  {
    id: 'bold-approachable',
    name: 'Bold & Approachable',
    headingType: 'slab-serif',
    bodyType: 'humanist-sans',
    mood: 'Strong yet friendly, confident but warm',
    useCase: 'Startups, fitness brands, outdoor companies',
  },
  {
    id: 'classic-modern',
    name: 'Classic Meets Modern',
    headingType: 'old-style-serif',
    bodyType: 'neo-grotesque',
    mood: 'Timeless credibility with contemporary clarity',
    useCase: 'Law firms, universities, heritage brands going digital',
  },
  {
    id: 'elegant-clean',
    name: 'Elegant & Clean',
    headingType: 'script',
    bodyType: 'geometric-sans',
    mood: 'Refined yet modern, personal but polished',
    useCase: 'Beauty brands, wedding industry, boutique shops',
  },
  {
    id: 'tech-forward',
    name: 'Tech Forward',
    headingType: 'geometric-sans',
    bodyType: 'monospace',
    mood: 'Innovative, precise, data-driven',
    useCase: 'SaaS products, fintech, developer tools, AI companies',
  },
  {
    id: 'editorial-authority',
    name: 'Editorial Authority',
    headingType: 'transitional-serif',
    bodyType: 'humanist-sans',
    mood: 'Trustworthy, intelligent, balanced',
    useCase: 'News publications, think tanks, healthcare, B2B',
  },
  {
    id: 'playful-grounded',
    name: 'Playful & Grounded',
    headingType: 'display',
    bodyType: 'humanist-sans',
    mood: 'Fun but legible, expressive but accessible',
    useCase: 'Children\'s brands, gaming, social apps, food & beverage',
  },
  {
    id: 'industrial-chic',
    name: 'Industrial Chic',
    headingType: 'slab-serif',
    bodyType: 'neo-grotesque',
    mood: 'Robust, no-nonsense, architectural',
    useCase: 'Construction, manufacturing, craft beer, workwear',
  },
  {
    id: 'warm-heritage',
    name: 'Warm Heritage',
    headingType: 'old-style-serif',
    bodyType: 'humanist-sans',
    mood: 'Nostalgic warmth with modern readability',
    useCase: 'Artisan food, wineries, bookstores, cultural institutions',
  },
  {
    id: 'minimal-statement',
    name: 'Minimal Statement',
    headingType: 'geometric-sans',
    bodyType: 'neo-grotesque',
    mood: 'Ultra-clean, focused, no distractions',
    useCase: 'Architecture firms, galleries, minimal tech brands',
  },
  {
    id: 'romantic-editorial',
    name: 'Romantic Editorial',
    headingType: 'didone',
    bodyType: 'humanist-sans',
    mood: 'Glamorous headlines with warm, readable body',
    useCase: 'Lifestyle magazines, skincare, interior design',
  },
  {
    id: 'brutalist-tech',
    name: 'Brutalist Tech',
    headingType: 'monospace',
    bodyType: 'geometric-sans',
    mood: 'Raw, systematic, intentionally stark',
    useCase: 'Web3, indie studios, data art, experimental branding',
  },
]

/* ─── Mood → Font Type Recommendations ─── */
export interface MoodFontRec {
  primaryType: string      // FontType.id — best single type
  secondaryType: string    // FontType.id — accent/complement
  pairing: string          // FontPairing.id — recommended combo
  note: string             // brief guidance
}

export const MOOD_FONT_MAP: Record<string, MoodFontRec> = {
  passionate:    { primaryType: 'didone',             secondaryType: 'slab-serif',     pairing: 'luxury-editorial',    note: 'Bold contrast and drama in the letterforms mirrors emotional intensity' },
  energetic:     { primaryType: 'display',            secondaryType: 'geometric-sans', pairing: 'playful-grounded',    note: 'High-energy display type grabs attention; geometric sans keeps it legible' },
  warm:          { primaryType: 'old-style-serif',    secondaryType: 'humanist-sans',  pairing: 'warm-heritage',       note: 'Traditional serifs and humanist shapes feel hand-touched and inviting' },
  bold:          { primaryType: 'slab-serif',         secondaryType: 'neo-grotesque',  pairing: 'industrial-chic',     note: 'Heavy slab serifs project confidence without shouting' },
  fierce:        { primaryType: 'display',            secondaryType: 'neo-grotesque',  pairing: 'playful-grounded',    note: 'Aggressive display type paired with neutral body creates controlled chaos' },
  joyful:        { primaryType: 'humanist-sans',      secondaryType: 'display',        pairing: 'playful-grounded',    note: 'Round, open shapes with playful display accents feel celebratory' },
  playful:       { primaryType: 'display',            secondaryType: 'humanist-sans',  pairing: 'playful-grounded',    note: 'Decorative headlines with friendly body text — fun that\'s still readable' },
  fresh:         { primaryType: 'geometric-sans',     secondaryType: 'humanist-sans',  pairing: 'minimal-statement',   note: 'Clean geometry feels new and uncluttered — like a first breath of spring' },
  hopeful:       { primaryType: 'humanist-sans',      secondaryType: 'old-style-serif',pairing: 'warm-heritage',       note: 'Warm, open letterforms convey optimism and growth' },
  whimsical:     { primaryType: 'script',             secondaryType: 'geometric-sans', pairing: 'elegant-clean',       note: 'Flowing script against precise geometry creates delightful tension' },
  serene:        { primaryType: 'humanist-sans',      secondaryType: 'transitional-serif', pairing: 'editorial-authority', note: 'Light-weight humanist sans with generous spacing breathes calm' },
  tranquil:      { primaryType: 'humanist-sans',      secondaryType: 'old-style-serif',pairing: 'warm-heritage',       note: 'Soft, natural proportions with plenty of white space' },
  cool:          { primaryType: 'geometric-sans',     secondaryType: 'monospace',      pairing: 'tech-forward',        note: 'Precise geometric forms feel calculated and sleek' },
  trustworthy:   { primaryType: 'transitional-serif', secondaryType: 'neo-grotesque',  pairing: 'editorial-authority', note: 'Baskerville-style serifs literally increase perceived truthfulness in studies' },
  minimal:       { primaryType: 'neo-grotesque',      secondaryType: 'geometric-sans', pairing: 'minimal-statement',   note: 'The font should disappear — let content and space speak' },
  luxurious:     { primaryType: 'didone',             secondaryType: 'geometric-sans', pairing: 'luxury-editorial',    note: 'Extreme contrast in Didone letterforms signals exclusivity and taste' },
  mysterious:    { primaryType: 'didone',             secondaryType: 'monospace',      pairing: 'luxury-editorial',    note: 'Dark elegance of Didone with technical precision of monospace — enigmatic' },
  romantic:      { primaryType: 'script',             secondaryType: 'humanist-sans',  pairing: 'elegant-clean',       note: 'Flowing calligraphic forms express tenderness and intimacy' },
  dramatic:      { primaryType: 'didone',             secondaryType: 'slab-serif',     pairing: 'luxury-editorial',    note: 'Maximum stroke contrast creates visual tension and theater' },
  nostalgic:     { primaryType: 'old-style-serif',    secondaryType: 'humanist-sans',  pairing: 'warm-heritage',       note: 'Classic typefaces carry memory — they feel like a well-worn book' },
  confident:     { primaryType: 'transitional-serif', secondaryType: 'neo-grotesque',  pairing: 'classic-modern',      note: 'Established serif forms backed by clean sans — authority without arrogance' },
  sophisticated: { primaryType: 'didone',             secondaryType: 'neo-grotesque',  pairing: 'luxury-editorial',    note: 'The editorial pairing of fashion and culture magazines worldwide' },
  rebellious:    { primaryType: 'display',            secondaryType: 'monospace',      pairing: 'brutalist-tech',      note: 'Rule-breaking display with raw monospace — counter-culture in type' },
  natural:       { primaryType: 'humanist-sans',      secondaryType: 'old-style-serif',pairing: 'warm-heritage',       note: 'Organic, hand-influenced proportions echo natural forms' },
  inviting:      { primaryType: 'humanist-sans',      secondaryType: 'geometric-sans', pairing: 'bold-approachable',   note: 'Round apertures and generous spacing say "come on in"' },
}

/* ─── Helper: get FontType by id ─── */
export function getFontType(id: string): FontType | undefined {
  return FONT_TYPES.find((t) => t.id === id)
}

/* ─── Helper: get FontPairing by id ─── */
export function getFontPairing(id: string): FontPairing | undefined {
  return FONT_PAIRINGS.find((p) => p.id === id)
}
