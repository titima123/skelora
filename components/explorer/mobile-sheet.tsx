'use client'

import { X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { BoneDetailContent } from './bone-detail'
import type { Bone } from '@/lib/anatomy'

interface MobileSheetProps {
  bone: Bone | null
  previous: Bone | null
  next: Bone | null
  reducedMotion: boolean
  onSelect: (id: string, focus: boolean) => void
  onClose: () => void
}

export function MobileSheet({ bone, previous, next, reducedMotion, onSelect, onClose }: MobileSheetProps) {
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

  if (!bone) return null

  return (
    <div
      className="fixed inset-0 z-50 desk:hidden"
      role="dialog"
      aria-modal="true"
      aria-label={`${bone.fullName} profile`}
    >
      <button
        type="button"
        aria-label="Close bone details"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-black/65 backdrop-blur-sm"
        tabIndex={-1}
      />

      <div className="sheet-enter absolute inset-x-0 bottom-0 flex max-h-[84dvh] flex-col overflow-hidden rounded-t-[28px] border-t border-white/[0.1] bg-[#070a0f]/98 shadow-[0_-30px_90px_rgba(0,0,0,0.75)] backdrop-blur-2xl">
        <div className="mx-auto mt-2.5 h-1 w-10 shrink-0 rounded-full bg-white/15" aria-hidden="true" />

        <div className="flex shrink-0 items-center justify-between border-b border-white/[0.06] px-5 py-3">
          <div className="flex items-center gap-2.5">
            <span
              className="h-1.5 w-1.5 rounded-full bg-electric shadow-[0_0_10px_2px_rgba(47,141,255,0.85)]"
              aria-hidden="true"
            />
            <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#b7c1d0]">
              Structure profile
            </p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close bone details"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.03] text-muted-foreground transition-colors active:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric/60"
          >
            <X size={15} aria-hidden="true" />
          </button>
        </div>

        <div className="flex min-h-0 flex-1 flex-col">
          <BoneDetailContent
            bone={bone}
            previous={previous}
            next={next}
            reducedMotion={reducedMotion}
            onSelect={onSelect}
          />
        </div>
      </div>
    </div>
  )
}
