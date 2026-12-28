'use client'

import gsap from 'gsap'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { DESKTOP_QUERY, useMediaQuery, useReducedMotion } from '@/hooks/use-media-query'
import {
  BONE_BY_ID,
  DEFAULT_BONE_ID,
  filterBones,
  focusOffsetForBone,
  getBoneNeighbors,
  type RegionId,
  type ViewId,
} from '@/lib/anatomy'
import { BoneBrowser } from './bone-browser'
import { BoneDetailPanel } from './bone-detail'
import { CalloutLabel } from './callout-label'
import { CreditsDialog } from './credits-dialog'
import { Header } from './header'
import { LoadingOverlay } from './loading-overlay'
import { MobileBrowserDrawer } from './mobile-browser'
import { MobileDock } from './mobile-dock'
import { MobileSheet } from './mobile-sheet'
import { SkeletonCanvas } from './scene/skeleton-canvas'
import type { FocusCommand, ZoomCommand } from './scene/camera-rig'
import { InteractionHint, TelemetryHud } from './scene-overlay'
import { ViewControls } from './view-controls'

export function SkeletonExplorer() {
  const rootRef = useRef<HTMLDivElement>(null)
  const railSearchRef = useRef<HTMLInputElement>(null)
  const drawerSearchRef = useRef<HTMLInputElement>(null)
  const hoveredRef = useRef<string | null>(null)
  const hasRevealedRef = useRef(false)

  const isDesktop = useMediaQuery(DESKTOP_QUERY, true)
  const reducedMotion = useReducedMotion()

  const [selectedId, setSelectedId] = useState<string | null>(DEFAULT_BONE_ID)
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [view, setView] = useState<ViewId>('front')
  const [viewNonce, setViewNonce] = useState(0)
  const [zoom, setZoom] = useState<ZoomCommand>({ nonce: 0, direction: 1 })
  const [resetNonce, setResetNonce] = useState(0)
  const [focus, setFocus] = useState<FocusCommand>({ nonce: 0, offsetY: 0 })
  const [autoRotate, setAutoRotate] = useState(false)
  const [query, setQuery] = useState('')
  const [region, setRegion] = useState<RegionId | 'all'>('all')
  const [revealed, setRevealed] = useState(false)
  const [hasInteracted, setHasInteracted] = useState(false)
  const [creditsOpen, setCreditsOpen] = useState(false)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [browserOpen, setBrowserOpen] = useState(false)

  const selectedBone = selectedId ? BONE_BY_ID[selectedId] ?? null : null
  const neighbors = useMemo(() => (selectedId ? getBoneNeighbors(selectedId) : null), [selectedId])
  const results = useMemo(() => filterBones(query, region), [query, region])

  // Keep camera and interface transitions on wall-clock time even on slow devices.
  useEffect(() => {
    gsap.ticker.lagSmoothing(0)
  }, [])

  // Prepare the interface for its entrance while the loading curtain is still up.
  useEffect(() => {
    if (reducedMotion || hasRevealedRef.current || !rootRef.current) return
    const targets = rootRef.current.querySelectorAll<HTMLElement>('[data-anim]')
    gsap.set(targets, { opacity: 0, y: 14 })
  }, [reducedMotion])

  const handleReveal = useCallback(() => {
    if (hasRevealedRef.current) return
    hasRevealedRef.current = true
    setRevealed(true)

    const root = rootRef.current
    if (!root) return

    const targets = root.querySelectorAll<HTMLElement>('[data-anim]')

    if (reducedMotion) {
      gsap.set(targets, { clearProps: 'opacity,transform' })
      return
    }

    const timeline = gsap.timeline({ defaults: { ease: 'power3.out' } })
    timeline
      .to('[data-anim="header"]', { opacity: 1, y: 0, duration: 0.7 }, 0)
      .to('[data-anim="hud"]', { opacity: 1, y: 0, duration: 0.8 }, 0.12)
      .to('[data-anim="left"]', { opacity: 1, y: 0, duration: 0.85 }, 0.14)
      .to('[data-anim="right"]', { opacity: 1, y: 0, duration: 0.9 }, 0.2)
      .to('[data-anim="controls"]', { opacity: 1, y: 0, duration: 0.75 }, 0.34)
      .to('[data-anim="tools"]', { opacity: 1, y: 0, duration: 0.75 }, 0.4)
  }, [reducedMotion])

  const clearHover = useCallback(() => {
    if (hoveredRef.current === null) return
    hoveredRef.current = null
    setHoveredId(null)
  }, [])

  const handleHover = useCallback((id: string) => {
    if (hoveredRef.current === id) return
    hoveredRef.current = id
    setHoveredId(id)
  }, [])

  const handleHoverEnd = useCallback((id: string) => {
    if (hoveredRef.current !== id) return
    hoveredRef.current = null
    setHoveredId(null)
  }, [])

  const selectBone = useCallback((id: string, shouldFocus: boolean) => {
    const bone = BONE_BY_ID[id]
    if (!bone) return

    setSelectedId(id)

    if (shouldFocus) {
      setFocus((previous) => ({
        nonce: previous.nonce + 1,
        // Compact layouts keep the full figure framed; desktop glides toward the selected bone.
        offsetY: isDesktop ? focusOffsetForBone(bone) : 0,
      }))
    }
  }, [isDesktop])

  const handleSelectFromCanvas = useCallback(
    (id: string) => {
      selectBone(id, false)
    },
    [selectBone],
  )

  const closeBrowser = useCallback(() => setBrowserOpen(false), [])
  const closeSheet = useCallback(() => setSheetOpen(false), [])
  const closeCredits = useCallback(() => setCreditsOpen(false), [])
  const openCredits = useCallback(() => setCreditsOpen(true), [])

  const handleSelectFromList = useCallback(
    (id: string, shouldFocus = true) => {
      selectBone(id, shouldFocus)
      setBrowserOpen(false)
    },
    [selectBone],
  )

  const handleQueryChange = useCallback((value: string) => setQuery(value), [])
  const handleRegionChange = useCallback((value: RegionId | 'all') => {
    setRegion(value)
    clearHover()
  }, [clearHover])
  const handleClearFilters = useCallback(() => {
    setQuery('')
    setRegion('all')
  }, [])

  const handleViewChange = useCallback(
    (nextView: ViewId) => {
      setView(nextView)
      setViewNonce((nonce) => nonce + 1)
      setAutoRotate(false)
      setHasInteracted(true)
      clearHover()
    },
    [clearHover],
  )

  const handleToggleAutoRotate = useCallback(() => {
    setAutoRotate((value) => !value)
    setHasInteracted(true)
  }, [])

  const handleZoom = useCallback((direction: 1 | -1) => {
    setZoom((previous) => ({ nonce: previous.nonce + 1, direction }))
    setHasInteracted(true)
  }, [])

  const handleZoomIn = useCallback(() => handleZoom(1), [handleZoom])
  const handleZoomOut = useCallback(() => handleZoom(-1), [handleZoom])

  const handleReset = useCallback(() => {
    setResetNonce((nonce) => nonce + 1)
    setViewNonce((nonce) => nonce + 1)
    setView('front')
    setAutoRotate(false)
    setHasInteracted(true)
    clearHover()
  }, [clearHover])

  const handleUserInteract = useCallback(() => {
    setAutoRotate(false)
    setHasInteracted(true)
  }, [])

  useEffect(() => {
    if (!isDesktop) return
    setBrowserOpen(false)
    setSheetOpen(false)
  }, [isDesktop])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) return

      const target = event.target as HTMLElement | null
      const tag = target?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || target?.isContentEditable) return
      if (!hasRevealedRef.current || creditsOpen || sheetOpen || browserOpen) return

      event.preventDefault()

      if (isDesktop) railSearchRef.current?.focus()
      else setBrowserOpen(true)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [browserOpen, creditsOpen, isDesktop, sheetOpen])

  const browserProps = {
    query,
    region,
    results,
    selectedId,
    hoveredId,
    onQueryChange: handleQueryChange,
    onRegionChange: handleRegionChange,
    onClearFilters: handleClearFilters,
    onHover: handleHover,
    onHoverEnd: handleHoverEnd,
    onHoverClear: clearHover,
    onOpenCredits: openCredits,
  }

  return (
    <div
      ref={rootRef}
      className="relative flex h-dvh w-full flex-col overflow-hidden bg-background text-foreground"
    >
      <LoadingOverlay reducedMotion={reducedMotion} onReveal={handleReveal} />

      <Header onOpenCredits={openCredits} />

      <div className="relative flex min-h-0 flex-1">
        <aside
          data-anim="left"
          aria-label="Bone index"
          className="rail-surface relative z-20 hidden w-[300px] shrink-0 flex-col border-r border-white/[0.06] desk:flex xl:w-[318px]"
        >
          <div className="min-h-0 flex-1">
            <BoneBrowser
              {...browserProps}
              variant="rail"
              searchInputRef={railSearchRef}
              onSelect={handleSelectFromList}
            />
          </div>
        </aside>

        <main aria-label="3D skeleton viewer" className="relative min-h-0 min-w-0 flex-1 overflow-hidden">
          <div className="scene-backdrop absolute inset-0" aria-hidden="true" />

          <SkeletonCanvas
            selectedId={selectedId}
            hoveredId={hoveredId}
            view={view}
            viewNonce={viewNonce}
            zoom={zoom}
            resetNonce={resetNonce}
            focus={focus}
            autoRotate={autoRotate}
            isDesktop={isDesktop}
            showCallout={isDesktop}
            reducedMotion={reducedMotion}
            onSelect={handleSelectFromCanvas}
            onHover={handleHover}
            onHoverEnd={handleHoverEnd}
            onHoverClear={clearHover}
            onUserInteract={handleUserInteract}
          />

          <div
            className="pointer-events-none absolute inset-0 z-[5] shadow-[inset_0_0_120px_40px_rgba(4,6,10,0.6)]"
            aria-hidden="true"
          />

          {isDesktop ? <CalloutLabel bone={selectedBone} /> : null}

          <TelemetryHud view={view} />

          <ViewControls
            view={view}
            autoRotate={autoRotate}
            onViewChange={handleViewChange}
            onToggleAutoRotate={handleToggleAutoRotate}
            onZoomIn={handleZoomIn}
            onZoomOut={handleZoomOut}
            onReset={handleReset}
          />

          <InteractionHint visible={!hasInteracted && revealed} />

          <p className="sr-only">
            Use the bone index or the slash key to search. Select a bone from the index to focus the camera on
            it. Rotate the model by dragging, and zoom with the scroll wheel, pinch gesture, or the zoom buttons.
          </p>
        </main>

        <BoneDetailPanel selectedId={selectedId} reducedMotion={reducedMotion} onSelect={selectBone} />
      </div>

      <MobileDock
        bone={selectedBone}
        onOpenDetails={() => setSheetOpen(true)}
        onOpenBrowser={() => setBrowserOpen(true)}
      />

      {sheetOpen && selectedBone ? (
        <MobileSheet
          bone={selectedBone}
          previous={neighbors?.previous ?? null}
          next={neighbors?.next ?? null}
          reducedMotion={reducedMotion}
          onSelect={selectBone}
          onClose={closeSheet}
        />
      ) : null}

      {browserOpen ? (
        <MobileBrowserDrawer
          {...browserProps}
          searchInputRef={drawerSearchRef}
          onSelect={handleSelectFromList}
          onClose={closeBrowser}
        />
      ) : null}

      <CreditsDialog open={creditsOpen} onClose={closeCredits} />

      <div className="grain" aria-hidden="true" />
    </div>
  )
}
