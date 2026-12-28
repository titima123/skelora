'use client'

import { Canvas } from '@react-three/fiber'
import { Component, Suspense, type ReactNode } from 'react'
import type { ViewId } from '@/lib/anatomy'
import { CameraRig, type FocusCommand, type ZoomCommand } from './camera-rig'
import { SkeletonModel } from './skeleton-model'
import { Studio } from './studio'

interface SkeletonCanvasProps {
  selectedId: string | null
  hoveredId: string | null
  view: ViewId
  viewNonce: number
  zoom: ZoomCommand
  resetNonce: number
  focus: FocusCommand
  autoRotate: boolean
  isDesktop: boolean
  showCallout: boolean
  reducedMotion: boolean
  onSelect: (id: string) => void
  onHover: (id: string) => void
  onHoverEnd: (id: string) => void
  onHoverClear: () => void
  onUserInteract: () => void
  onCameraReady?: () => void
}

export function SkeletonCanvas({
  selectedId,
  hoveredId,
  view,
  viewNonce,
  zoom,
  resetNonce,
  focus,
  autoRotate,
  isDesktop,
  showCallout,
  reducedMotion,
  onSelect,
  onHover,
  onHoverEnd,
  onHoverClear,
  onUserInteract,
  onCameraReady,
}: SkeletonCanvasProps) {
  return (
    <SceneBoundary>
      <div
        className="absolute inset-0"
        role="img"
        aria-label="Interactive 3D model of a human skeleton. Drag to rotate, scroll or pinch to zoom, and select a bone to inspect it."
      >
        <Canvas
          dpr={isDesktop ? [1, 1.75] : [1, 1.5]}
          camera={{ fov: 30, near: 0.05, far: 40, position: [0, 0.1, 3.88] }}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          onPointerMissed={onHoverClear}
        >
          <Suspense fallback={null}>
            <Studio compact={!isDesktop} reducedMotion={reducedMotion} />
            <SkeletonModel
              selectedId={selectedId}
              hoveredId={hoveredId}
              showCallout={showCallout}
              reducedMotion={reducedMotion}
              onSelect={onSelect}
              onHover={onHover}
              onHoverEnd={onHoverEnd}
            />
            <CameraRig
              view={view}
              viewNonce={viewNonce}
              zoom={zoom}
              resetNonce={resetNonce}
              focus={focus}
              autoRotate={autoRotate}
              reducedMotion={reducedMotion}
              onUserInteract={onUserInteract}
              onReady={onCameraReady}
            />
          </Suspense>
        </Canvas>
      </div>
    </SceneBoundary>
  )
}

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error: unknown) {
    console.error('[v0] 3D skeleton scene failed to render:', error)
  }

  render() {
    if (this.state.failed) {
      return (
        <div className="absolute inset-0 flex items-center justify-center px-6" role="alert">
          <div className="max-w-sm rounded-2xl border border-border bg-panel/90 p-6 text-center backdrop-blur-xl">
            <p className="font-display text-base font-medium text-foreground">The 3D view could not load</p>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              WebGL may be unavailable in this browser. You can still browse and search every bone from the index.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 rounded-full border border-electric/40 bg-electric/10 px-5 py-2 text-xs font-medium uppercase tracking-[0.18em] text-electric transition-colors hover:bg-electric/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}
