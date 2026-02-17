import { useState, useRef, useEffect } from 'react'
import { type OklchColor, parseColor, toHexValue, randomColor, formatColor } from '../lib/color'

interface Props {
  color: OklchColor
  onChange: (c: OklchColor) => void
}

export default function ColorInput({ color, onChange }: Props) {
  const [text, setText] = useState(toHexValue(color))
  const [focused, setFocused] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const hexValue = toHexValue(color)

  useEffect(() => {
    if (!focused) {
      setText(toHexValue(color))
    }
  }, [color, focused])

  function handleTextChange(val: string) {
    setText(val)
    const parsed = parseColor(val)
    if (parsed) onChange(parsed)
  }

  function handlePickerChange(e: React.ChangeEvent<HTMLInputElement>) {
    const parsed = parseColor(e.target.value)
    if (parsed) onChange(parsed)
  }

  function handleRandom() {
    onChange(randomColor())
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter') {
      inputRef.current?.blur()
    }
  }

  return (
    <div className="flex items-center gap-3">
      {/* Native color picker */}
      <div className="relative">
        <input
          type="color"
          value={hexValue}
          onChange={handlePickerChange}
          className="w-10 h-10 rounded-lg cursor-pointer"
          title="Pick a color"
        />
      </div>

      {/* Text input */}
      <div className="relative flex-1 max-w-[260px]">
        <input
          ref={inputRef}
          type="text"
          value={text}
          onChange={(e) => handleTextChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false)
            setText(toHexValue(color))
          }}
          onKeyDown={handleKeyDown}
          spellCheck={false}
          className="w-full bg-surface-2 border border-border text-text-primary
                     font-mono text-sm px-3.5 py-2.5 rounded-xl
                     outline-none focus:border-accent/50 transition-colors
                     placeholder:text-text-tertiary"
          placeholder="#000000 or any CSS color"
        />
      </div>

      {/* Random button */}
      <button
        onClick={handleRandom}
        className="control-btn control-btn-inactive flex items-center gap-1.5
                   bg-surface-2 border-border hover:border-border-strong"
        title="Random color (Space)"
      >
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor"
             strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="2" width="20" height="20" rx="3" />
          <circle cx="8" cy="8" r="1.5" fill="currentColor" />
          <circle cx="16" cy="8" r="1.5" fill="currentColor" />
          <circle cx="8" cy="16" r="1.5" fill="currentColor" />
          <circle cx="16" cy="16" r="1.5" fill="currentColor" />
          <circle cx="12" cy="12" r="1.5" fill="currentColor" />
        </svg>
        <span className="hidden sm:inline">Random</span>
      </button>
    </div>
  )
}
