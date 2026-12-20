import { useEffect, useRef, useState } from 'react'
import { createEmptyTemplate } from '../data/empty-template'
import { OAKWOOD_TEMPLATE } from '../data/oakwood-template'
import { useI18n, translateError } from '../i18n'
import { exportMap, importMapFromFile, isHexcrawlFile } from '../lib/persistence'
import { cloneMap } from '../lib/validation'
import { IconChevronDown, IconDownload, IconFile, IconHex, IconHexFlat, IconMap, IconUpload } from './icons'
import type { HexCrawlerMap, HexOrientation } from '../types/map'
import type { Locale } from '../i18n'

interface ToolbarProps {
  title: string
  onTitleChange: (title: string) => void
  onImport: (map: HexCrawlerMap) => void
  onNew: (map: HexCrawlerMap) => void
  onPreview: () => void
  onError: (message: string) => void
  map: HexCrawlerMap
  orientation: HexOrientation
  onOrientationChange: (orientation: HexOrientation) => void
}

function OrientationToggle({
  orientation,
  onChange,
}: {
  orientation: HexOrientation
  onChange: (orientation: HexOrientation) => void
}) {
  const { t } = useI18n()

  return (
    <div className="orientation-toggle toolbar__orientation" role="group" aria-label={t('toolbar.orientation')}>
      <button
        type="button"
        title={t('toolbar.orientationPointy')}
        aria-label={t('toolbar.orientationPointy')}
        aria-pressed={orientation === 'pointy'}
        className={orientation === 'pointy' ? 'orientation-toggle__option--active' : undefined}
        onClick={() => onChange('pointy')}
      >
        <IconHex />
      </button>
      <button
        type="button"
        title={t('toolbar.orientationFlat')}
        aria-label={t('toolbar.orientationFlat')}
        aria-pressed={orientation === 'flat'}
        className={orientation === 'flat' ? 'orientation-toggle__option--active' : undefined}
        onClick={() => onChange('flat')}
      >
        <IconHexFlat />
      </button>
    </div>
  )
}

function LanguageToggle() {
  const { locale, setLocale, t } = useI18n()
  const options: Array<{ value: Locale; label: string }> = [
    { value: 'en', label: 'EN' },
    { value: 'pt-BR', label: 'PT' },
  ]

  return (
    <div className="lang-toggle toolbar__language" role="group" aria-label={t('toolbar.language')}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className={locale === option.value ? 'lang-toggle__option--active' : undefined}
          onClick={() => setLocale(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}

export function Toolbar({
  title,
  onTitleChange,
  onImport,
  onNew,
  onPreview,
  onError,
  map,
  orientation,
  onOrientationChange,
}: ToolbarProps) {
  const { t } = useI18n()
  const importRef = useRef<HTMLInputElement>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!menuOpen) return
    const handleClick = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenuOpen(false)
    }
    document.addEventListener('click', handleClick)
    return () => document.removeEventListener('click', handleClick)
  }, [menuOpen])

  const handleImportFile = async (file: File | undefined) => {
    if (!file || !isHexcrawlFile(file)) return
    try {
      const imported = await importMapFromFile(file)
      onImport(imported)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'messages.importFailed'
      onError(translateError(message, t))
    }
  }

  const confirmAndNew = (template: HexCrawlerMap, labelKey: 'confirm.blankLabel' | 'confirm.sampleLabel') => {
    setMenuOpen(false)
    if (window.confirm(t('confirm.newMap', { label: t(labelKey) }))) {
      onNew(cloneMap(template))
    }
  }

  return (
    <header className="toolbar no-print">
      <div className="toolbar__brand">
        <span className="toolbar__mark" aria-hidden="true">
          <svg viewBox="0 0 48 48">
            <polygon
              points="24,3 43,14 43,34 24,45 5,34 5,14"
              fill="none"
              stroke="#6d4e20"
              strokeWidth={2.5}
            />
            <polygon
              points="24,12 36,19 36,33 24,40 12,33 12,19"
              fill="#c99b4f"
              opacity={0.35}
            />
          </svg>
        </span>
        <div className="toolbar__text">
          <span className="toolbar__eyebrow">{t('toolbar.eyebrow')}</span>
          <label className="toolbar__title field">
            <span className="sr-only">{t('toolbar.mapTitle')}</span>
            <input
              type="text"
              className="toolbar__title-input"
              value={title}
              onChange={(e) => onTitleChange(e.target.value)}
              placeholder={t('toolbar.mapTitle')}
            />
          </label>
        </div>
      </div>

      <div className="toolbar__actions">
        <OrientationToggle orientation={orientation} onChange={onOrientationChange} />
        <LanguageToggle />
        <div className="toolbar__divider" />
        <button
          type="button"
          className="icon-btn"
          title={t('toolbar.import')}
          aria-label={t('toolbar.import')}
          onClick={() => importRef.current?.click()}
        >
          <IconUpload />
        </button>
        <button
          type="button"
          className="icon-btn"
          title={t('toolbar.export')}
          aria-label={t('toolbar.export')}
          onClick={() => {
            void exportMap(map).catch((err) => {
              const message = err instanceof Error ? err.message : 'messages.exportFailed'
              onError(translateError(message, t))
            })
          }}
        >
          <IconDownload />
        </button>
        <div className="toolbar__divider" />
        <div className="menu" ref={menuRef}>
          <button
            type="button"
            className="btn-compact menu__trigger"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
          >
            {t('toolbar.newMap')}
            <IconChevronDown className="menu__caret" />
          </button>
          <div className={`menu__panel${menuOpen ? ' menu__panel--open' : ''}`}>
            <button
              type="button"
              className="menu__item"
              onClick={() => confirmAndNew(createEmptyTemplate(t), 'confirm.blankLabel')}
            >
              <IconFile />
              {t('toolbar.blank')}
            </button>
            <button
              type="button"
              className="menu__item"
              onClick={() => confirmAndNew(OAKWOOD_TEMPLATE, 'confirm.sampleLabel')}
            >
              <IconMap />
              {t('toolbar.sample')}
            </button>
          </div>
        </div>
        <button type="button" className="btn-compact btn-primary" onClick={onPreview}>
          {t('toolbar.previewPrint')}
        </button>
        <input
          ref={importRef}
          type="file"
          accept=".json,.hexcrawl.json,application/json"
          hidden
          onChange={(e) => {
            void handleImportFile(e.target.files?.[0])
            e.target.value = ''
          }}
        />
      </div>
    </header>
  )
}
