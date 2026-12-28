'use client'

import { ExternalLink, X } from 'lucide-react'
import { useEffect, useRef } from 'react'

interface CreditsDialogProps {
  open: boolean
  onClose: () => void
}

const LINKS = [
  {
    label: 'CC BY 4.0 licence',
    href: 'https://creativecommons.org/licenses/by/4.0/',
  },
  {
    label: 'human-muscle-rig on GitHub',
    href: 'https://github.com/robin38n/human-muscle-rig',
  },
  {
    label: 'BodyParts3D · DBCLS',
    href: 'https://dbarchive.biosciencedbc.jp/en/bodyparts3d/',
  },
]

export function CreditsDialog({ open, onClose }: CreditsDialogProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return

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
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[110] flex items-end justify-center p-4 sm:items-center">
      <button
        type="button"
        aria-label="Close credits dialog"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-black/70 backdrop-blur-md"
        tabIndex={-1}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="credits-title"
        className="fade-up relative z-10 max-h-[88dvh] w-full max-w-lg overflow-y-auto rounded-3xl border border-white/[0.1] bg-[#080b11] p-6 shadow-[0_40px_120px_-30px_rgba(0,0,0,0.95)] scroll-slim sm:p-8"
      >
        <div className="flex items-start justify-between gap-6">
          <div>
            <p className="text-[9.5px] font-medium uppercase tracking-[0.26em] text-electric-soft">
              Attribution &amp; licence
            </p>
            <h2
              id="credits-title"
              className="mt-2.5 font-display text-[26px] font-medium leading-none tracking-[-0.02em] text-white"
            >
              Model credits
            </h2>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close credits"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.03] text-muted-foreground transition-colors hover:border-electric/35 hover:bg-electric/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric/60"
          >
            <X size={15} aria-hidden="true" />
          </button>
        </div>

        <div className="mt-6 h-px w-full bg-gradient-to-r from-electric/50 via-white/10 to-transparent" aria-hidden="true" />

        <p className="mt-6 text-[13.5px] leading-[1.7] text-[#b3bdcc]">
          The skeleton geometry is adapted from <span className="text-white">human-muscle-rig</span>, an open
          anatomy model built from the BodyParts3D database.
        </p>

        <blockquote className="mt-4 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4 text-[12.5px] leading-[1.7] text-[#d3d9e3]">
          human-muscle-rig © 2026 Robin Neubauer, licensed under CC BY 4.0. Adapted from BodyParts3D, © The
          Database Center for Life Science, licensed under CC Attribution 4.0 International.
        </blockquote>

        <p className="mt-4 text-[12.5px] leading-[1.7] text-muted-foreground">
          <span className="font-medium text-[#c7d0dd]">Changes:</span> the male specimen geometry was reduced
          to its 37 bone structures, split into individual selectable meshes and re-rendered with a custom
          material system. The interface, lighting and editorial text are original to OSTEON.
        </p>

        <ul className="mt-5 flex flex-col divide-y divide-white/[0.06] overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.02]">
          {LINKS.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-4 px-4 py-3 text-[12.5px] font-medium text-[#dbe2ec] transition-colors hover:bg-electric/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-electric/60"
              >
                {link.label}
                <ExternalLink size={13} strokeWidth={1.7} aria-hidden="true" className="shrink-0 text-muted-foreground" />
              </a>
            </li>
          ))}
        </ul>

        <p className="mt-5 text-[11px] leading-relaxed text-muted-foreground/70">
          For educational reference only. This atlas is not a substitute for professional medical advice,
          diagnosis or treatment.
        </p>

        <button
          type="button"
          onClick={onClose}
          className="mt-6 h-11 w-full rounded-full bg-electric text-[11px] font-semibold uppercase tracking-[0.2em] text-white shadow-[0_0_30px_-8px_rgba(47,141,255,0.9)] transition-colors hover:bg-[#4a9dff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
        >
          Back to the atlas
        </button>
      </div>
    </div>
  )
}
