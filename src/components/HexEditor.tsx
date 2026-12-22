import { useEffect, useRef, useState } from 'react'
import { useI18n, translateError } from '../i18n'
import { resizeImageToDataUrl } from '../lib/images'
import { categoryLabel, getTileById, isTileReference, resolveImageSrc } from '../lib/tiles'
import type { HexCell, ImageRotation } from '../types/map'
import {
  IconFlipHorizontal,
  IconFlipVertical,
  IconHex,
  IconImage,
  IconMap,
  IconRotate,
  IconUpload,
  IconX,
} from './icons'
import { TilePicker } from './TilePicker'

interface HexEditorProps {
  hex: HexCell
  hexCount: number
  onChange: (patch: Partial<HexCell>) => void
  onError: (message: string) => void
  onSelectHex: (id: number) => void
  onExpand: () => void
  onOpenSubMap: () => void
  onRemoveSubMap: () => void
}

type AppearanceTab = 'library' | 'upload'

function appearanceCaption(value: string | null): string | null {
  if (!value) return null
  if (isTileReference(value)) {
    const tile = getTileById(value.slice('tile:'.length))
    return tile ? `${tile.label} · ${categoryLabel(tile.category)}` : null
  }
  return null
}

export function HexEditor({
  hex,
  hexCount,
  onChange,
  onError,
  onSelectHex,
  onExpand,
  onOpenSubMap,
  onRemoveSubMap,
}: HexEditorProps) {
  const { t } = useI18n()
  const fileRef = useRef<HTMLInputElement>(null)
  const nameRef = useRef<HTMLInputElement>(null)
  const [appearanceTab, setAppearanceTab] = useState<AppearanceTab>('library')
  const [dragging, setDragging] = useState(false)
  const previewSrc = resolveImageSrc(hex.imageDataUrl)
  const caption = appearanceCaption(hex.imageDataUrl)
  const hasSubMap = Boolean(hex.subMap)

  const handleImageUpload = async (file: File | undefined) => {
    if (!file) return
    try {
      const dataUrl = await resizeImageToDataUrl(file)
      onChange({ imageDataUrl: dataUrl, imageRotation: 0, imageFlipH: false, imageFlipV: false })
    } catch (err) {
      const message = err instanceof Error ? err.message : 'messages.imageUploadFailed'
      onError(translateError(message, t))
    }
  }

  const handleRotate = () => {
    // Round any legacy 90°-step value onto the 60° grid before advancing.
    const current = Math.round((hex.imageRotation ?? 0) / 60) * 60
    const next = ((current + 60) % 360) as ImageRotation
    onChange({ imageRotation: next })
  }

  const handleRemoveSubMap = () => {
    if (window.confirm(t('confirm.removeSubMap'))) {
      onRemoveSubMap()
    }
  }

  useEffect(() => {
    nameRef.current?.focus()
  }, [hex.id])

  return (
    <section className="hex-editor panel">
      <div className="hex-editor__nav">
        <button
          type="button"
          className="btn-compact"
          disabled={hex.id <= 1}
          onClick={() => onSelectHex(hex.id - 1)}
        >
          {t('hexEditor.prev')}
        </button>
        <h2>
          <small>{t('hexEditor.location')}</small>
          {t('hexEditor.title', { id: hex.id })}
        </h2>
        <button
          type="button"
          className="btn-compact"
          disabled={hex.id >= hexCount}
          onClick={() => onSelectHex(hex.id + 1)}
        >
          {t('hexEditor.next')}
        </button>
      </div>

      <div className="location-head">
        <span className="location-head__label">{t('hexEditor.locationName')}</span>
        <input
          type="text"
          className="input-title"
          value={hex.name}
          onChange={(e) => onChange({ name: e.target.value })}
          placeholder={t('hexEditor.namePlaceholder')}
          ref={nameRef}
        />
      </div>
      <textarea
        className="input-plain"
        rows={3}
        value={hex.description}
        onChange={(e) => onChange({ description: e.target.value })}
        placeholder={t('hexEditor.descriptionPlaceholder')}
      />
      <div className="field__meta">{t('hexEditor.descriptionHint')}</div>

      <hr className="subsection-divider" />

      <div className="subsection-head">
        <h3>{t('hexEditor.appearance')}</h3>
        <span className="subsection-head__hint">{t('hexEditor.appearanceHint')}</span>
      </div>

      <div className="appearance">
        <div className="appearance__preview-wrap">
          <div className="appearance__preview">
            {previewSrc ? (
              <img
                src={previewSrc}
                alt={t('hexEditor.title', { id: hex.id })}
                style={{
                  transform: `rotate(${hex.imageRotation ?? 0}deg) scaleX(${hex.imageFlipH ? -1 : 1}) scaleY(${hex.imageFlipV ? -1 : 1})`,
                }}
              />
            ) : (
              <div className="appearance__preview-empty">
                <IconImage className="icon--lg" />
              </div>
            )}
          </div>
          {caption && <span className="appearance__preview-caption">{caption}</span>}
          {hex.imageDataUrl && (
            <div className="appearance__transform-controls">
              <button
                type="button"
                className="icon-btn"
                title={t('hexEditor.rotate')}
                aria-label={t('hexEditor.rotate')}
                onClick={handleRotate}
              >
                <IconRotate />
              </button>
              <button
                type="button"
                className={`icon-btn${hex.imageFlipH ? ' icon-btn--active' : ''}`}
                title={t('hexEditor.flipHorizontal')}
                aria-label={t('hexEditor.flipHorizontal')}
                aria-pressed={Boolean(hex.imageFlipH)}
                onClick={() => onChange({ imageFlipH: !hex.imageFlipH })}
              >
                <IconFlipHorizontal />
              </button>
              <button
                type="button"
                className={`icon-btn${hex.imageFlipV ? ' icon-btn--active' : ''}`}
                title={t('hexEditor.flipVertical')}
                aria-label={t('hexEditor.flipVertical')}
                aria-pressed={Boolean(hex.imageFlipV)}
                onClick={() => onChange({ imageFlipV: !hex.imageFlipV })}
              >
                <IconFlipVertical />
              </button>
            </div>
          )}
          {hex.imageDataUrl && (
            <button
              type="button"
              className="btn-small btn-secondary appearance__remove"
              onClick={() =>
                onChange({ imageDataUrl: null, imageRotation: 0, imageFlipH: false, imageFlipV: false })
              }
            >
              <IconX />
              {t('hexEditor.clearImage')}
            </button>
          )}
        </div>

        <div className="appearance__body">
          <div className="segmented" role="tablist" aria-label={t('hexEditor.appearance')}>
            <button
              type="button"
              role="tab"
              aria-selected={appearanceTab === 'library'}
              className={`segmented__btn${appearanceTab === 'library' ? ' segmented__btn--active' : ''}`}
              onClick={() => setAppearanceTab('library')}
            >
              <IconMap />
              {t('hexEditor.tileLibrary')}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={appearanceTab === 'upload'}
              className={`segmented__btn${appearanceTab === 'upload' ? ' segmented__btn--active' : ''}`}
              onClick={() => setAppearanceTab('upload')}
            >
              <IconImage />
              {t('hexEditor.uploadImageTab')}
            </button>
          </div>

          {appearanceTab === 'library' ? (
            <TilePicker
              selectedValue={hex.imageDataUrl}
              onSelect={(imageDataUrl) =>
                onChange({ imageDataUrl, imageRotation: 0, imageFlipH: false, imageFlipV: false })
              }
            />
          ) : (
            <div
              className={`dropzone${dragging ? ' dropzone--drag' : ''}`}
              tabIndex={0}
              role="button"
              aria-label={t('hexEditor.uploadCustom')}
              onClick={() => fileRef.current?.click()}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  fileRef.current?.click()
                }
              }}
              onDragOver={(e) => {
                e.preventDefault()
                setDragging(true)
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault()
                setDragging(false)
                void handleImageUpload(e.dataTransfer.files?.[0])
              }}
            >
              <IconUpload className="icon--lg dropzone__icon" />
              <span className="dropzone__title">
                {t('hexEditor.dragHint')} <u>{t('hexEditor.browse')}</u>
              </span>
              <span className="dropzone__hint">{t('hexEditor.dropHint')}</span>
              <input
                ref={fileRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                hidden
                onChange={(e) => {
                  void handleImageUpload(e.target.files?.[0])
                  e.target.value = ''
                }}
              />
            </div>
          )}
        </div>
      </div>

      <hr className="subsection-divider" />

      <div className="subsection-head">
        <h3>{t('nested.sectionTitle')}</h3>
        {!hasSubMap && <span className="subsection-head__hint">{t('nested.sectionHint')}</span>}
      </div>
      {hasSubMap ? (
        <div className="nested-box">
          <span className="nested-box__label">{t('nested.hasSubMapLabel')}</span>
          <div className="nested-box__actions">
            <button type="button" className="btn-small btn-primary" onClick={onOpenSubMap}>
              <IconHex />
              {t('nested.openMap')}
            </button>
            <button type="button" className="btn-small btn-secondary" onClick={handleRemoveSubMap}>
              {t('nested.removeMap')}
            </button>
          </div>
        </div>
      ) : (
        <div className="nested-box">
          <span className="nested-box__label">{t('nested.noSubMapLabel')}</span>
          <div className="nested-box__actions">
            <button type="button" className="btn-small" onClick={onExpand}>
              <IconHex />
              {t('nested.expandMap')}
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
