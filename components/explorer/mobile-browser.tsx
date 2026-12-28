'use client'

import { Bone, X } from 'lucide-react'
import { useEffect, useRef, type RefObject } from 'react'
import { BoneBrowser } from './bone-browser'
import type { Bone as BoneModel, RegionId } from '@/lib/anatomy'

interface MobileBrowserDrawerProps {
  query: string
  region: RegionId | 'all'
  results: readonly BoneModel[]
  selectedId: string | null
  hoveredId: string | null
  searchInputRef: RefObject<HTMLInputElement | null>
  onQueryChange: (value: string) => void
  onRegionChange: (region: RegionId | 'all') => void
  onClearFilters: () => void
  onSelect: (id: string, focus: boolean) => void
  onHover: (id: string) => void
  onHoverEnd: (id: string) => void
  onHoverClear: () => void
  onOpenCredits: () => void
  onClose: () => void
}

export function MobileBrowserDrawer({
  query,
  region,
  results,
  selectedId,
  hoveredId,
  searchInputRef,
  onQueryChange,
  onRegionChange,
  onClearFilters,
  onSelect,
  onHover,
  onHoverEnd,
  onHoverClear,
  onOpenCredits,
  onClose,
}: MobileBrowserDrawerProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null
    closeButtonRef.current?.focus()

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      previouslyFocused?.focus?.()
    }
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#05070b]/97 backdrop-blur-2xl desk:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Browse and search bones"
    >
      <div className="drawer-enter flex min-h-0 flex-1 flex-col">
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-white/[0.06] px-4">
          <div className="flex items-center gap-2.5">
            <Bone size={15} strokeWidth={1.8} className="text-electric-soft" aria-hidden="true" />
            <span className="text-[10px] font-medium uppercase tracking-[0.26em] text-[#b7c1d0]">
              Explore the atlas
            </span>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close bone search"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.03] text-[#c4cedd] transition-colors active:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric/60"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        <div className="min-h-0 flex-1">
          <BoneBrowser
            variant="drawer"
            query={query}
            region={region}
            results={results}
            selectedId={selectedId}
            hoveredId={hoveredId}
            searchInputRef={searchInputRef}
            onQueryChange={onQueryChange}
            onRegionChange={onRegionChange}
            onClearFilters={onClearFilters}
            onSelect={onSelect}
            onHover={onHover}
            onHoverEnd={onHoverEnd}
            onHoverClear={onHoverClear}
            onOpenCredits={onOpenCredits}
            onClose={onClose}
          />
        </div>
      </div>
    </div>
  )
}
