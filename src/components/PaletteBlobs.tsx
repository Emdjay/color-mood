import { useMemo } from 'react'
import { type OklchColor, toHexValue } from '../lib/color'

interface Props {
  colors: OklchColor[]
}

const BLOB_CONFIG = [
  { size: 700, x: '12%', y: '10%',  opacity: 0.45, animation: 'blobDrift1', duration: '38s', delay: '0s' },
  { size: 600, x: '78%', y: '15%',  opacity: 0.5,  animation: 'blobDrift2', duration: '44s', delay: '-8s' },
  { size: 800, x: '50%', y: '45%',  opacity: 0.3,  animation: 'blobDrift3', duration: '52s', delay: '-16s' },
  { size: 550, x: '18%', y: '72%',  opacity: 0.5,  animation: 'blobDrift1', duration: '42s', delay: '-24s' },
  { size: 650, x: '82%', y: '78%',  opacity: 0.4,  animation: 'blobDrift2', duration: '48s', delay: '-12s' },
]

export default function PaletteBlobs({ colors }: Props) {
  const hexColors = useMemo(
    () => colors.map((c) => toHexValue(c)),
    [colors],
  )

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
      {BLOB_CONFIG.map((blob, i) => {
        const color = hexColors[i % hexColors.length] ?? '#e8a44a'
        return (
          <div
            key={i}
            className="absolute rounded-full blur-[160px]"
            style={{
              width: blob.size,
              height: blob.size,
              left: blob.x,
              top: blob.y,
              opacity: blob.opacity,
              backgroundColor: color,
              transform: 'translate(-50%, -50%)',
              transition: 'background-color 1.5s ease',
              animation: `${blob.animation} ${blob.duration} ease-in-out ${blob.delay} infinite alternate`,
              willChange: 'transform',
            }}
          />
        )
      })}
    </div>
  )
}
