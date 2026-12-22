import { useCallback, useState } from 'react'
import { Breadcrumb } from './components/Breadcrumb'
import { HexEditor } from './components/HexEditor'
import { HexGrid } from './components/HexGrid'
import { PrintLayout, type PrintFactionsLayout, type PrintPageOrientation } from './components/PrintLayout'
import { SectionEditors } from './components/SectionEditors'
import { Toolbar } from './components/Toolbar'
import { useMapState } from './hooks/useMapState'
import { translateError, useI18n } from './i18n'
import { isHexcrawlFile, importMapFromFile } from './lib/persistence'
import type { AppMode } from './types/map'
import './styles/global.css'
import './styles/editor.css'
import './styles/print.css'

function App() {
  const { t } = useI18n()
  const [mode, setMode] = useState<AppMode>('edit')
  const [pageOrientation, setPageOrientation] = useState<PrintPageOrientation>('portrait')
  const [factionsLayout, setFactionsLayout] = useState<PrintFactionsLayout>('side')
  const {
    rootMap,
    map,
    breadcrumbs,
    selectedHexId,
    setSelectedHexId,
    message,
    showMessage,
    replaceMap,
    navigateTo,
    setTitle,
    setHexOrientation,
    updateHex,
    expandSelectedHex,
    openSubMap,
    removeSelectedSubMap,
    setEncounter,
    setRumour,
    updateFaction,
    setFactionResource,
    addFactionResource,
    removeFactionResource,
    setFactionGoal,
    addFactionGoal,
    removeFactionGoal,
  } = useMapState()

  const selectedHex = map.hexes.find((h) => h.id === selectedHexId) ?? map.hexes[0]

  const handleDrop = useCallback(
    async (e: React.DragEvent) => {
      e.preventDefault()
      const file = e.dataTransfer.files[0]
      if (!file || !isHexcrawlFile(file)) return
      try {
        const imported = await importMapFromFile(file)
        replaceMap(imported)
        showMessage(t('messages.importSuccess'))
      } catch (err) {
        const message = err instanceof Error ? err.message : 'messages.importFailed'
        showMessage(translateError(message, t))
      }
    },
    [replaceMap, showMessage, t],
  )

  return (
    <div
      className={`app app--${mode}`}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => void handleDrop(e)}
    >
      {message && (
        <div className="toast no-print" role="status">
          {message}
        </div>
      )}

      {mode === 'edit' ? (
        <>
          <Toolbar
            title={map.title}
            onTitleChange={setTitle}
            onImport={replaceMap}
            onNew={replaceMap}
            onPreview={() => setMode('print')}
            onError={showMessage}
            map={rootMap}
            orientation={map.hexOrientation ?? 'pointy'}
            onOrientationChange={setHexOrientation}
          />
          <Breadcrumb segments={breadcrumbs} onNavigate={navigateTo} />
          <main className="editor-layout no-print">
            <div className="editor-workspace">
              <aside className="editor-layout__map">
                <div className="map-card__header">
                  <span className="map-card__title">{t('hexGrid.regionMap')}</span>
                  <span className="map-card__hint">{t('hexGrid.hint')}</span>
                </div>
                <div className="hex-stage">
                  <HexGrid
                    hexes={map.hexes}
                    selectedHexId={selectedHexId}
                    interactive
                    orientation={map.hexOrientation ?? 'pointy'}
                    onSelectHex={setSelectedHexId}
                    onOpenHex={openSubMap}
                  />
                </div>
                <div className="legend">
                  <span className="legend__item">
                    <span className="legend__swatch legend__swatch--named" />
                    {t('hexGrid.legendNamed')}
                  </span>
                  <span className="legend__item">
                    <span className="legend__swatch legend__swatch--nested" />
                    {t('hexGrid.legendNested')}
                  </span>
                  <span className="legend__item">
                    <span className="legend__swatch legend__swatch--selected" />
                    {t('hexGrid.legendSelected')}
                  </span>
                </div>
                <div className="hex-jump" role="listbox" aria-label={t('hexEditor.jump')}>
                  {map.hexes.map((hex) => (
                    <button
                      key={hex.id}
                      type="button"
                      role="option"
                      aria-selected={hex.id === selectedHexId}
                      title={hex.name || t('print.locationFallback', { id: hex.id })}
                      className={`hex-jump__item${hex.id === selectedHexId ? ' hex-jump__item--active' : ''}${hex.name ? ' hex-jump__item--named' : ''}${hex.subMap ? ' hex-jump__item--nested' : ''}`}
                      onClick={() => setSelectedHexId(hex.id)}
                      onDoubleClick={() => {
                        if (hex.subMap) openSubMap(hex.id)
                      }}
                    >
                      {hex.id}
                    </button>
                  ))}
                </div>
              </aside>
              <HexEditor
                hex={selectedHex}
                hexCount={map.hexes.length}
                onChange={(patch) => updateHex(selectedHex.id, patch)}
                onError={showMessage}
                onSelectHex={setSelectedHexId}
                onExpand={() => expandSelectedHex(t)}
                onOpenSubMap={() => openSubMap(selectedHex.id)}
                onRemoveSubMap={removeSelectedSubMap}
              />
            </div>
            <SectionEditors
              map={map}
              onSetEncounter={setEncounter}
              onSetRumour={setRumour}
              onUpdateFaction={updateFaction}
              onSetFactionResource={setFactionResource}
              onAddFactionResource={addFactionResource}
              onRemoveFactionResource={removeFactionResource}
              onSetFactionGoal={setFactionGoal}
              onAddFactionGoal={addFactionGoal}
              onRemoveFactionGoal={removeFactionGoal}
            />
          </main>
        </>
      ) : (
        <div className="print-mode">
          <div className="print-toolbar no-print">
            <button type="button" className="btn-secondary" onClick={() => setMode('edit')}>
              {t('print.backToEditor')}
            </button>
            <div className="print-option-group" role="group" aria-label={t('print.pageOrientation')}>
              <button
                type="button"
                className={`print-option${pageOrientation === 'portrait' ? ' print-option--active' : ''}`}
                aria-pressed={pageOrientation === 'portrait'}
                onClick={() => setPageOrientation('portrait')}
              >
                {t('print.orientationPortrait')}
              </button>
              <button
                type="button"
                className={`print-option${pageOrientation === 'landscape' ? ' print-option--active' : ''}`}
                aria-pressed={pageOrientation === 'landscape'}
                onClick={() => setPageOrientation('landscape')}
              >
                {t('print.orientationLandscape')}
              </button>
            </div>
            <div className="print-option-group" role="group" aria-label={t('print.factionsLayout')}>
              <button
                type="button"
                className={`print-option${factionsLayout === 'side' ? ' print-option--active' : ''}`}
                aria-pressed={factionsLayout === 'side'}
                onClick={() => setFactionsLayout('side')}
              >
                {t('print.factionsLayoutSide')}
              </button>
              <button
                type="button"
                className={`print-option${factionsLayout === 'below' ? ' print-option--active' : ''}`}
                aria-pressed={factionsLayout === 'below'}
                onClick={() => setFactionsLayout('below')}
              >
                {t('print.factionsLayoutBelow')}
              </button>
            </div>
            <button type="button" className="btn-primary" onClick={() => window.print()}>
              {t('print.printSavePdf')}
            </button>
          </div>
          <PrintLayout rootMap={rootMap} pageOrientation={pageOrientation} factionsLayout={factionsLayout} />
        </div>
      )}
    </div>
  )
}

export default App
