import { useEffect, useState } from 'react'

interface ToastProps {
  message: string
  visible: boolean
  onDone: () => void
}

export default function Toast({ message, visible, onDone }: ToastProps) {
  const [exiting, setExiting] = useState(false)

  useEffect(() => {
    if (!visible) return
    setExiting(false)
    const t = setTimeout(() => setExiting(true), 1800)
    const t2 = setTimeout(() => onDone(), 2100)
    return () => { clearTimeout(t); clearTimeout(t2) }
  }, [visible, message, onDone])

  if (!visible && !exiting) return null

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 pointer-events-none">
      <div
        className={`glass-panel px-5 py-3 flex items-center gap-2.5 shadow-2xl
          ${exiting ? 'toast-exit' : 'toast-enter'}`}
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="shrink-0">
          <path
            d="M13.5 4.5L6.5 11.5L2.5 7.5"
            stroke="#e8a44a"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span className="text-sm font-medium text-text-primary whitespace-nowrap">
          {message}
        </span>
      </div>
    </div>
  )
}
