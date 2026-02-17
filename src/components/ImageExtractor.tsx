import { useState, useRef, useCallback } from 'react'
import { type OklchColor, toHexValue } from '../lib/color'
import { extractColorsFromFile } from '../lib/extract'

interface Props {
  onExtract: (colors: OklchColor[]) => void
  onToast: (msg: string) => void
}

export default function ImageExtractor({ onExtract, onToast }: Props) {
  const [dragging, setDragging] = useState(false)
  const [preview, setPreview] = useState<string | null>(null)
  const [extractedColors, setExtractedColors] = useState<OklchColor[]>([])
  const [loading, setLoading] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const previewUrlRef = useRef<string | null>(null)
  const busyRef = useRef(false)

  const processFile = useCallback(
    async (file: File) => {
      if (!file.type.startsWith('image/')) {
        onToast('Please drop an image file')
        return
      }

      // Prevent concurrent extractions
      if (busyRef.current) return
      busyRef.current = true
      setLoading(true)

      try {
        // Do ALL processing before any state updates
        const result = await extractColorsFromFile(file, 5)

        if (result.colors.length === 0) {
          // Still show preview even if extraction failed
          if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current)
          previewUrlRef.current = result.previewUrl
          setPreview(result.previewUrl)
          setExtractedColors([])
          onToast('Could not extract colors')
          return
        }

        // Revoke old URL, then batch-update all state at once
        if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current)
        previewUrlRef.current = result.previewUrl

        // These updates are batched by React 18
        setPreview(result.previewUrl)
        setExtractedColors(result.colors)
      } catch {
        onToast('Failed to process image')
      } finally {
        setLoading(false)
        busyRef.current = false
      }
    },
    [onToast],
  )

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setDragging(false)
      const file = e.dataTransfer.files[0]
      if (file) processFile(file)
    },
    [processFile],
  )

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (file) processFile(file)
    },
    [processFile],
  )

  const handleApply = useCallback(() => {
    if (extractedColors.length > 0) {
      onExtract(extractedColors)
      onToast('Palette extracted from image')
    }
  }, [extractedColors, onExtract, onToast])

  const handleClear = useCallback(() => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current)
      previewUrlRef.current = null
    }
    setPreview(null)
    setExtractedColors([])
    if (inputRef.current) inputRef.current.value = ''
  }, [])

  return (
    <div>
      <h3 className="text-[11px] uppercase tracking-[0.15em] text-text-tertiary font-medium mb-1">
        Extract from Image
      </h3>
      <p className="text-[11px] text-text-tertiary/60 mb-3">
        Drop any photo, illustration, or screenshot to pull its 5 dominant colors into your palette instantly.
      </p>

      {!preview ? (
        /* ─── Drop Zone ─── */
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          className={`
            relative flex flex-col items-center justify-center gap-2
            py-8 rounded-xl border-2 border-dashed cursor-pointer
            transition-all duration-200
            ${dragging
              ? 'border-accent bg-accent/[0.06] scale-[1.01]'
              : 'border-border hover:border-border-strong hover:bg-white/[0.02]'
            }
          `}
        >
          {loading ? (
            <span className="text-sm text-text-secondary animate-pulse">
              Extracting colors...
            </span>
          ) : (
            <>
              <svg
                width="28" height="28" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
                className="text-text-tertiary"
              >
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <path d="m21 15-5-5L5 21" />
              </svg>
              <span className="text-sm text-text-secondary">
                {dragging ? 'Drop image here' : 'Drop an image or click to browse'}
              </span>
              <span className="text-[10px] text-text-tertiary">
                JPG, PNG, WebP, GIF
              </span>
            </>
          )}
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            onChange={handleFileInput}
            className="hidden"
          />
        </div>
      ) : (
        /* ─── Preview + Extracted Colors ─── */
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Image preview */}
          <div className="relative shrink-0">
            <img
              src={preview}
              alt="Source"
              className="w-full sm:w-40 h-28 object-cover rounded-xl"
            />
            <button
              onClick={handleClear}
              className="absolute top-1.5 right-1.5 w-6 h-6 rounded-md bg-black/60
                         flex items-center justify-center text-white/80 hover:text-white
                         hover:bg-black/80 transition-colors"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none"
                   stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          {/* Extracted colors */}
          <div className="flex-1 flex flex-col gap-3">
            <div className="flex gap-1.5 h-12 rounded-xl overflow-hidden">
              {extractedColors.map((c, i) => (
                <div
                  key={i}
                  className="flex-1 transition-colors duration-300"
                  style={{ backgroundColor: toHexValue(c) }}
                />
              ))}
            </div>

            <div className="flex gap-2">
              <button
                onClick={handleApply}
                className="control-btn flex-1 text-center bg-accent/15 text-accent
                           border-accent/30 hover:bg-accent/25 transition-all font-medium"
              >
                Apply to Palette
              </button>
              <button
                onClick={handleClear}
                className="control-btn control-btn-inactive bg-surface-2 border-border"
              >
                Clear
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
