import QRCode from 'qrcode'
import { useMemo } from 'react'

export default function BruteQrCode({
  value,
  size = 96,
  fgColor = '#050505',
  bgColor = '#FFFFFF',
  label = 'Scannable QR Code',
  className = '',
}) {
  const { modulesCount, rects } = useMemo(() => {
    const qr = QRCode.create(String(value || 'https://brutefit.in'), {
      errorCorrectionLevel: 'M',
    })
    const count = qr.modules.size
    const data = qr.modules.data
    const points = []

    for (let r = 0; r < count; r += 1) {
      for (let c = 0; c < count; c += 1) {
        if (data[r * count + c]) {
          points.push({ x: c, y: r })
        }
      }
    }
    return { modulesCount: count, rects: points }
  }, [value])

  const quiet = 2
  const viewSize = modulesCount + quiet * 2

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${viewSize} ${viewSize}`}
      role="img"
      aria-label={label}
      shapeRendering="crispEdges"
      className={className}
    >
      <rect width={viewSize} height={viewSize} fill={bgColor} />
      {rects.map((pt) => (
        <rect
          key={`${pt.x}-${pt.y}`}
          x={pt.x + quiet}
          y={pt.y + quiet}
          width={1}
          height={1}
          fill={fgColor}
        />
      ))}
    </svg>
  )
}
