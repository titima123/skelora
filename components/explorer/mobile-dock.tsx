'use client'

import { ChevronUp, Search } from 'lucide-react'
import { BONES, padIndex, type Bone } from '@/lib/anatomy'

interface MobileDockProps {
  bone: Bone | null
  onOpenDetails: () => void
  onOpenBrowser: () => void
}

export function MobileDock({ bone, onOpenDetails, onOpenBrowser }: MobileDockProps) {
  return (
    <section
      aria-label="Selected bone summary"
      className="relative z-30 shrink-0 border-t border-white/[0.08] bg-[#070a0f]/95 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3.5 backdrop-blur-2xl desk:hidden"
    >
      <div className="mx-auto w-full max-w-3xl px-5">
      <div className="mx-auto mb-3 h-[2px] w-8 rounded-full bg-electric/70" aria-hidden="true" />

      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="shrink-0 text-[9px] font-medium uppercase tracking-[0.22em] text-electric-soft">
              {bone ? `${padIndex(bone.index)} / ${String(BONES.length).padStart(2, '0')}` : 'Atlas'}
            </span>
            <span className="h-1 w-1 shrink-0 rounded-full bg-white/20" aria-hidden="true" />
            <span className="truncate text-[9px] font-medium uppercase tracking-[0.22em] text-muted-foreground">
              {bone ? bone.group : 'Human skeleton'}
            </span>
          </div>
          <h2 className="mt-1.5 truncate font-display text-[22px] font-medium leading-tight tracking-[-0.02em] text-white">
            {bone ? bone.name : 'Select a bone'}
          </h2>
          <p className="mt-1 line-clamp-1 text-[12px] leading-relaxed text-muted-foreground">
            {bone ? bone.tagline : 'Tap any bone on the model to inspect it.'}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenDetails}
          disabled={!bone}
          aria-label={bone ? `Open details for ${bone.fullName}` : 'Open bone details'}
          className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-electric px-4 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-white shadow-[0_0_28px_-8px_rgba(47,141,255,0.95)] transition-colors active:bg-[#4a9dff] disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
        >
          Details
          <ChevronUp size={15} strokeWidth={2} aria-hidden="true" />
        </button>
      </div>

      <button
        type="button"
        onClick={onOpenBrowser}
        className="mt-3.5 flex h-10 w-full items-center gap-2.5 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3.5 text-[12.5px] text-muted-foreground transition-colors active:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric/60"
      >
        <Search size={14} strokeWidth={1.8} aria-hidden="true" />
        Search all bones
        <span className="ml-auto text-[9px] uppercase tracking-[0.18em] text-muted-foreground/55">
          {BONES.length} structures
        </span>
      </button>
      </div>
    </section>
  )
}
