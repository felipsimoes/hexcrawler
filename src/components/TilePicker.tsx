import { useState } from 'react'
import { useI18n } from '../i18n'
import {
  TILE_CATEGORIES,
  getTilesByCategory,
  isTileReference,
  toTileReference,
} from '../lib/tiles'
import { IconCheck } from './icons'

interface TilePickerProps {
  selectedValue: string | null
  onSelect: (imageDataUrl: string) => void
}

export function TilePicker({ selectedValue, onSelect }: TilePickerProps) {
  const { t } = useI18n()
  const [category, setCategory] = useState(TILE_CATEGORIES[0] ?? 'foundation')
  const tiles = getTilesByCategory(category)

  const selectedTileId =
    selectedValue && isTileReference(selectedValue) ? selectedValue.slice('tile:'.length) : null

  const categoryLabel = (cat: string) => {
    const key = `tiles.${cat}` as const
    const translated = t(key)
    return translated === key ? cat : translated
  }

  return (
    <div className="tile-picker">
      <div className="tile-picker__categories">
        {TILE_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`pill${cat === category ? ' pill--active' : ''}`}
            onClick={() => setCategory(cat)}
          >
            {categoryLabel(cat)}
          </button>
        ))}
      </div>
      <div className="tile-grid">
        {tiles.map((tile) => {
          const selected = selectedTileId === tile.id
          return (
            <button
              key={tile.id}
              type="button"
              className={`tile-item${selected ? ' tile-item--selected' : ''}`}
              onClick={() => onSelect(toTileReference(tile.id))}
              title={tile.label}
            >
              <img src={tile.url} alt={tile.label} loading="lazy" />
              <span className="tile-item__label">{tile.label}</span>
              {selected && (
                <span className="tile-item__check">
                  <IconCheck />
                </span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
