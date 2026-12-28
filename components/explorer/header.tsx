'use client'

import { Bone, Info } from 'lucide-react'

interface HeaderProps {
  onOpenCredits: () => void
}

export function Header({ onOpenCredits }: HeaderProps) {
  return (
    <header
      data-anim="header"
      className="relative z-30 flex h-14 shrink-0 items-center justify-between gap-4 border-b border-white/[0.06] bg-[#050608]/85 px-4 backdrop-blur-xl sm:px-6 desk:h-[72px] desk:px-8"
    >
      <div className="flex items-center gap-3">
        <div className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-electric/35 bg-electric/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_0_24px_-6px_rgba(47,141,255,0.75)]">
          <Bone size={17} strokeWidth={1.8} className="text-electric-soft" aria-hidden="true" />
        </div>
        <div className="leading-none">
          <p className="font-display text-[15px] font-semibold tracking-[0.24em] text-white">OSTEON</p>
          <p className="mt-1.5 text-[8.5px] font-medium uppercase tracking-[0.34em] text-muted-foreground">
            Anatomy explorer
          </p>
        </div>
      </div>

      <div className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-3 text-[9.5px] font-medium uppercase tracking-[0.3em] text-muted-foreground xl:flex">
        <span>Human skeletal system</span>
        <span className="h-1 w-1 rounded-full bg-electric/70" aria-hidden="true" />
        <span>Interactive 3D atlas</span>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <div className="hidden items-center gap-2 md:flex">
          <span className="soft-pulse h-1.5 w-1.5 rounded-full bg-electric shadow-[0_0_10px_2px_rgba(47,141,255,0.9)]" />
          <span className="text-[9.5px] font-medium uppercase tracking-[0.24em] text-muted-foreground">
            37 structures
          </span>
        </div>
        <span className="hidden h-4 w-px bg-white/10 md:block" aria-hidden="true" />
        <button
          type="button"
          onClick={onOpenCredits}
          aria-label="View model credits and licence"
          className="inline-flex h-9 items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] px-3.5 text-[10px] font-medium uppercase tracking-[0.18em] text-[#b6c0cf] transition-colors duration-300 hover:border-electric/35 hover:bg-electric/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric/60"
        >
          <Info size={13} strokeWidth={1.8} aria-hidden="true" />
          <span className="hidden sm:inline">Model credits</span>
        </button>
      </div>
    </header>
  )
}
