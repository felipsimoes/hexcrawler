import { useId } from 'react'
import {
  HEX_BADGE_RADIUS,
  HEX_GAP,
  HEX_POSITIONS,
  HEX_SIZE,
  axialToPixel,
  badgePosition,
  getGridBounds,
  hexImageTransform,
  hexPolygonPoints,
} from '../data/hex-layout'
import { resolveImageSrc } from '../lib/tiles'
import { useI18n } from '../i18n'
import type { HexCell, HexOrientation } from '../types/map'

interface HexGridProps {
  hexes: HexCell[]
  selectedHexId?: number
  interactive?: boolean
  size?: number
  orientation?: HexOrientation
  onSelectHex?: (id: number) => void
  onOpenHex?: (id: number) => void
  showLabels?: boolean
  className?: string
}

export function HexGrid({
  hexes,
  selectedHexId,
  interactive = false,
  size = HEX_SIZE,
  orientation = 'pointy',
  onSelectHex,
  onOpenHex,
  showLabels = true,
  className,
}: HexGridProps) {
  const { t } = useI18n()
  // Unique per instance, so multiple grids on the same page (e.g. print view
  // with nested maps) don't collide on <clipPath> ids and steal each other's shapes.
  const gridId = useId().replace(/:/g, '')
  const hexMap = new Map(hexes.map((h) => [h.id, h]))
  const bounds = getGridBounds(size, orientation)
  const padding = 4
  const viewWidth = bounds.width + padding * 2
  const viewHeight = bounds.height + padding * 2
  const offsetX = -bounds.minX + padding
  const offsetY = -bounds.minY + padding
  const drawSize = size - HEX_GAP
  const gridCenterX = (bounds.minX + bounds.maxX) / 2 + offsetX
  const gridCenterY = (bounds.minY + bounds.maxY) / 2 + offsetY

  const cells = HEX_POSITIONS.map((pos) => {
    const hex = hexMap.get(pos.id)
    const { x, y } = axialToPixel(pos.q, pos.r, size, orientation)
    const cx = x + offsetX
    const cy = y + offsetY
    const points = hexPolygonPoints(cx, cy, drawSize, orientation)
    const badge = badgePosition(cx, cy, drawSize, gridCenterX, gridCenterY)
    const imageSrc = resolveImageSrc(hex?.imageDataUrl ?? null)
    return { pos, hex, cx, cy, points, badge, imageSrc }
  })

  return (
    <svg
      className={className ? `hex-grid ${className}` : 'hex-grid'}
      viewBox={`0 0 ${viewWidth} ${viewHeight}`}
      width={viewWidth}
      height={viewHeight}
      preserveAspectRatio="xMidYMid meet"
      role={interactive ? 'listbox' : 'img'}
      aria-label={t('hexGrid.ariaLabel')}
    >
      <defs>
        {cells.map(({ pos, cx, cy }) => {
          const clipId = `hex-clip-${gridId}-${pos.id}`
          return (
            <clipPath key={clipId} id={clipId}>
              <polygon points={hexPolygonPoints(cx, cy, drawSize, orientation)} />
            </clipPath>
          )
        })}
      </defs>

      {cells.map(({ pos, hex, cx, cy, points, imageSrc }) => {
        const isSelected = selectedHexId === pos.id

        return (
          <g
            key={pos.id}
            className={`hex-cell${isSelected ? ' hex-cell--selected' : ''}${interactive ? ' hex-cell--interactive' : ''}`}
            onClick={interactive ? () => onSelectHex?.(pos.id) : undefined}
            onDoubleClick={
              interactive && hex?.subMap ? () => onOpenHex?.(pos.id) : undefined
            }
            onKeyDown={
              interactive
                ? (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      onSelectHex?.(pos.id)
                    }
                  }
                : undefined
            }
            role={interactive ? 'option' : undefined}
            aria-selected={interactive ? isSelected : undefined}
            tabIndex={interactive ? 0 : undefined}
          >
            <polygon className="hex-cell__shape" points={points} />
            {imageSrc ? (
              <image
                href={imageSrc}
                x={cx - drawSize}
                y={cy - drawSize}
                width={drawSize * 2}
                height={drawSize * 2}
                clipPath={`url(#hex-clip-${gridId}-${pos.id})`}
                preserveAspectRatio="xMidYMid slice"
                transform={hexImageTransform(cx, cy, hex?.imageRotation ?? 0, hex?.imageFlipH, hex?.imageFlipV)}
              />
            ) : (
              <g clipPath={`url(#hex-clip-${gridId}-${pos.id})`}>
                <rect
                  x={cx - drawSize}
                  y={cy - drawSize}
                  width={drawSize * 2}
                  height={drawSize * 2}
                  className="hex-cell__placeholder"
                />
                <g
                  className="hex-cell__placeholder-icon"
                  transform={`translate(${cx - 7}, ${cy - 7}) scale(0.6)`}
                  stroke="currentColor"
                  strokeWidth={1.8}
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 20h9" />
                  <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z" />
                </g>
              </g>
            )}
            {showLabels && hex?.name && (
              <foreignObject
                x={cx - drawSize * 0.72}
                y={cy - 14}
                width={drawSize * 1.44}
                height={28}
              >
                <div className="hex-cell__name">{hex.name}</div>
              </foreignObject>
            )}
            <polygon className="hex-cell__border" points={points} />
            {hex?.subMap && (
              <circle
                className="hex-cell__expand-mark"
                cx={cx}
                cy={cy + drawSize * 0.55}
                r={4}
              />
            )}
          </g>
        )
      })}

      {cells.map(({ pos, badge }) => (
        <g key={`badge-${pos.id}`} className="hex-cell__badge">
          <circle cx={badge.x} cy={badge.y} r={HEX_BADGE_RADIUS} />
          <text x={badge.x} y={badge.y + 4} textAnchor="middle">
            {pos.id}
          </text>
        </g>
      ))}
    </svg>
  )
}
