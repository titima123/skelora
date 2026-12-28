'use client'

import { ChevronRight, Search, SearchX, X } from 'lucide-react'
import { useEffect, type RefObject } from 'react'
import {
  BONES,
  REGIONS,
  groupBonesByRegion,
  padIndex,
  type Bone,
  type RegionId,
} from '@/lib/anatomy'
import { cn } from '@/lib/utils'

interface BoneBrowserProps {
  query: string
  region: RegionId | 'all'
  results: readonly Bone[]
  selectedId: string | null
  hoveredId: string | null
  searchInputRef?: RefObject<HTMLInputElement | null>
  variant?: 'rail' | 'drawer'
  onQueryChange: (value: string) => void
  onRegionChange: (region: RegionId | 'all') => void
  onClearFilters: () => void
  onSelect: (id: string, focus: boolean) => void
  onHover: (id: string) => void
  onHoverEnd: (id: string) => void
  onHoverClear: () => void
  onOpenCredits: () => void
  onClose?: () => void
}

export function BoneBrowser({
  query,
  region,
  results,
  selectedId,
  hoveredId,
  searchInputRef,
  variant = 'rail',
  onQueryChange,
  onRegionChange,
  onClearFilters,
  onSelect,
  onHover,
  onHoverEnd,
  onHoverClear,
  onOpenCredits,
  onClose,
}: BoneBrowserProps) {
  const groups = groupBonesByRegion(results)
  const trimmedQuery = query.trim()
  const isDrawer = variant === 'drawer'

  useEffect(() => {
    if (!selectedId) return
    const row = document.getElementById(`bone-row-${variant}-${selectedId}`)
    row?.scrollIntoView({ block: 'center' })
  }, [selectedId, query, region, variant])

  return (
    <div className={cn('flex h-full min-h-0 flex-col', isDrawer ? 'px-4 pb-5 pt-1' : 'px-4 pb-4 pt-5')}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="h-1.5 w-1.5 rounded-full bg-electric shadow-[0_0_10px_2px_rgba(47,141,255,0.85)]" aria-hidden="true" />
          <h2 className="font-display text-[10px] font-medium uppercase tracking-[0.28em] text-[#b7c1d0]">
            Bone index
          </h2>
        </div>
        <span className="font-display text-[10px] tabular-nums tracking-[0.16em] text-muted-foreground">
          {String(results.length).padStart(2, '0')}
          <span className="text-muted-foreground/45"> / {BONES.length}</span>
        </span>
      </div>

      <div className="relative mt-4">
        <label htmlFor={`bone-search-${variant}`} className="sr-only">
          Search bones by name, Latin term or region
        </label>
        <Search
          size={15}
          strokeWidth={1.8}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <input
          ref={searchInputRef}
          id={`bone-search-${variant}`}
          type="search"
          inputMode="search"
          autoComplete="off"
          spellCheck={false}
          value={query}
          placeholder="Search bones, Latin names…"
          onChange={(event) => onQueryChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing || event.keyCode === 229) return
            if (event.key === 'Enter' && results.length > 0) {
              event.preventDefault()
              onSelect(results[0].id, true)
            }
            if (event.key === 'Escape') {
              if (query) onQueryChange('')
              else event.currentTarget.blur()
            }
          }}
          className="h-11 w-full rounded-xl border border-white/[0.08] bg-white/[0.035] pl-10 pr-10 text-[16px] text-foreground placeholder:text-muted-foreground/70 transition-colors duration-200 focus:border-electric/50 focus:bg-white/[0.05] focus:outline-none focus:ring-2 focus:ring-electric/20 sm:text-[13px] [&::-webkit-search-cancel-button]:hidden"
        />
        {query ? (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => {
              onQueryChange('')
              searchInputRef?.current?.focus()
            }}
            className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-white/[0.06] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric/60"
          >
            <X size={14} aria-hidden="true" />
          </button>
        ) : (
          <kbd className="pointer-events-none absolute right-3 top-1/2 hidden h-5 min-w-5 -translate-y-1/2 items-center justify-center rounded border border-white/10 bg-white/[0.04] px-1.5 font-sans text-[10px] text-muted-foreground sm:inline-flex">
            /
          </kbd>
        )}
      </div>

      <div className="mt-3.5 flex flex-wrap gap-1.5" role="group" aria-label="Filter bones by region">
        <FilterChip active={region === 'all'} onClick={() => onRegionChange('all')}>
          All
        </FilterChip>
        {REGIONS.map((item) => (
          <FilterChip key={item.id} active={region === item.id} onClick={() => onRegionChange(item.id)}>
            {item.short}
          </FilterChip>
        ))}
      </div>

      {trimmedQuery ? (
        <p className="mt-3 text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground" aria-live="polite">
          {results.length} {results.length === 1 ? 'match' : 'matches'} for “{trimmedQuery}”
        </p>
      ) : null}

      <div
        className="scroll-slim -mr-1 mt-1 min-h-0 flex-1 overflow-y-auto pr-1"
        onMouseLeave={onHoverClear}
        onScroll={onHoverClear}
      >
        {results.length === 0 ? (
          <div className="flex h-full min-h-[260px] flex-col items-center justify-center px-6 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/[0.08] bg-white/[0.03]">
              <SearchX size={19} strokeWidth={1.6} className="text-muted-foreground" aria-hidden="true" />
            </div>
            <p className="mt-4 font-display text-[15px] font-medium text-white">No bones found</p>
            <p className="mt-1.5 max-w-[210px] text-[12.5px] leading-relaxed text-muted-foreground">
              Try another common name, Latin term, or clear the region filter.
            </p>
            <button
              type="button"
              onClick={onClearFilters}
              className="mt-5 rounded-full border border-electric/35 bg-electric/10 px-4 py-2 text-[10.5px] font-medium uppercase tracking-[0.18em] text-electric-soft transition-colors hover:bg-electric/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric/60"
            >
              Reset search
            </button>
          </div>
        ) : (
          groups.map(({ region: regionMeta, bones }) => (
            <section key={regionMeta.id} aria-labelledby={`region-${variant}-${regionMeta.id}`} className="pb-1">
              <div className="flex items-center gap-3 px-2.5 pb-1.5 pt-4">
                <h3
                  id={`region-${variant}-${regionMeta.id}`}
                  className="text-[9.5px] font-medium uppercase tracking-[0.24em] text-muted-foreground/85"
                >
                  {regionMeta.label}
                </h3>
                <span className="h-px flex-1 bg-white/[0.055]" aria-hidden="true" />
                <span className="font-display text-[9.5px] tabular-nums text-muted-foreground/55">
                  {bones.length}
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                {bones.map((bone) => {
                  const isSelected = bone.id === selectedId
                  const isHovered = bone.id === hoveredId

                  return (
                    <button
                      key={bone.id}
                      id={`bone-row-${variant}-${bone.id}`}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => onSelect(bone.id, true)}
                      onMouseEnter={() => onHover(bone.id)}
                      onMouseLeave={() => onHoverEnd(bone.id)}
                      onFocus={() => onHover(bone.id)}
                      onBlur={() => onHoverEnd(bone.id)}
                      className={cn(
                        'group relative flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric/60',
                        isSelected
                          ? 'bg-electric/[0.13] text-white'
                          : isHovered
                            ? 'bg-white/[0.05] text-white'
                            : 'text-[#c3cbd8] hover:bg-white/[0.035] hover:text-white',
                      )}
                    >
                      {isSelected ? (
                        <span
                          className="absolute left-0 top-1/2 h-5 w-[2px] -translate-y-1/2 rounded-full bg-electric shadow-[0_0_12px_rgba(47,141,255,0.95)]"
                          aria-hidden="true"
                        />
                      ) : null}
                      <span
                        className={cn(
                          'w-5 shrink-0 font-display text-[10px] tabular-nums tracking-[0.08em]',
                          isSelected ? 'text-electric-soft' : 'text-muted-foreground/55',
                        )}
                      >
                        {padIndex(bone.index)}
                      </span>
                      <span className="min-w-0 flex-1 truncate text-[13px] font-medium tracking-[0.005em]">
                        {bone.name}
                      </span>
                      <span
                        className={cn(
                          'shrink-0 text-[9px] uppercase tracking-[0.16em] transition-colors',
                          isSelected ? 'text-electric-soft/85' : 'text-muted-foreground/70',
                        )}
                      >
                        {bone.sideLabel || 'Midline'}
                      </span>
                      <ChevronRight
                        size={13}
                        strokeWidth={1.8}
                        aria-hidden="true"
                        className={cn(
                          'shrink-0 transition-all duration-200',
                          isSelected
                            ? 'translate-x-0 text-electric-soft opacity-100'
                            : '-translate-x-1 text-muted-foreground opacity-0 group-hover:translate-x-0 group-hover:opacity-70 group-focus-visible:translate-x-0 group-focus-visible:opacity-70',
                        )}
                      />
                    </button>
                  )
                })}
              </div>
            </section>
          ))
        )}
      </div>

      {isDrawer ? (
        <p className="mt-3 shrink-0 text-center text-[10px] leading-relaxed text-muted-foreground/70">
          {BONES.length} selectable structures · human-muscle-rig · CC BY 4.0
        </p>
      ) : (
        <div className="mt-3 shrink-0 border-t border-white/[0.06] pt-3.5">
          <button
            type="button"
            onClick={onOpenCredits}
            className="block w-full rounded-lg px-1 text-left text-[10px] leading-relaxed text-muted-foreground/75 transition-colors hover:text-[#b6c3d6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric/60"
          >
            <span className="block font-medium uppercase tracking-[0.16em] text-muted-foreground">
              Model &amp; licence
            </span>
            <span className="mt-1 block">
              human-muscle-rig © 2026 Robin Neubauer · CC BY 4.0 · BodyParts3D
            </span>
          </button>
        </div>
      )}
    </div>
  )
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'h-7 rounded-full border px-3 text-[10.5px] font-medium tracking-[0.04em] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric/60',
        active
          ? 'border-electric/40 bg-electric/15 text-white'
          : 'border-white/[0.07] text-muted-foreground hover:border-white/15 hover:text-white',
      )}
    >
      {children}
    </button>
  )
}
