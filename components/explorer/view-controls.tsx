'use client'

import { Minus, Plus, RotateCcw, RotateCw } from 'lucide-react'
import { VIEWS, type ViewId } from '@/lib/anatomy'
import { cn } from '@/lib/utils'

interface ViewControlsProps {
  view: ViewId
  autoRotate: boolean
  onViewChange: (view: ViewId) => void
  onToggleAutoRotate: () => void
  onZoomIn: () => void
  onZoomOut: () => void
  onReset: () => void
}

const TOOL_BUTTON_CLASS =
  'flex h-9 w-9 items-center justify-center rounded-full border border-white/[0.08] bg-[#070a10]/75 text-[#c4cedd] shadow-[0_10px_30px_-12px_rgba(0,0,0,0.9)] backdrop-blur-xl transition-all duration-300 hover:border-electric/40 hover:bg-electric/[0.12] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric/60 desk:h-10 desk:w-10'

export function ViewControls({
  view,
  autoRotate,
  onViewChange,
  onToggleAutoRotate,
  onZoomIn,
  onZoomOut,
  onReset,
}: ViewControlsProps) {
  return (
    <>
      <div className="pointer-events-auto absolute bottom-4 left-1/2 z-20 -translate-x-1/2 sm:bottom-6">
        <div
          data-anim="controls"
          role="group"
          aria-label="Camera viewing angle"
          className="flex items-center gap-0.5 rounded-full border border-white/[0.09] bg-[#070a10]/80 p-1 shadow-[0_24px_70px_-24px_rgba(0,0,0,0.95),inset_0_1px_0_rgba(255,255,255,0.05)] backdrop-blur-2xl"
        >
          {VIEWS.map((item) => {
            const active = view === item.id

            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                aria-label={`${item.technical} view`}
                title={`${item.technical} view`}
                onClick={() => onViewChange(item.id)}
                className={cn(
                  'inline-flex h-9 items-center justify-center rounded-full px-3.5 text-[10.5px] font-medium uppercase tracking-[0.16em] transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric/70 sm:px-4 desk:h-10 desk:px-5 desk:text-[11px]',
                  active
                    ? 'bg-electric text-white shadow-[0_0_26px_-4px_rgba(47,141,255,0.9),inset_0_1px_0_rgba(255,255,255,0.28)]'
                    : 'text-muted-foreground hover:bg-white/[0.05] hover:text-white',
                )}
              >
                {item.label}
              </button>
            )
          })}
        </div>
      </div>

      <div className="pointer-events-auto absolute right-3 top-3 z-20 sm:right-5 sm:top-5 desk:right-6 desk:top-1/2 desk:-translate-y-1/2">
        <div data-anim="tools" className="flex flex-row gap-2 desk:flex-col">
        <button type="button" aria-label="Zoom in" title="Zoom in" onClick={onZoomIn} className={TOOL_BUTTON_CLASS}>
          <Plus size={16} strokeWidth={1.8} aria-hidden="true" />
        </button>
        <button type="button" aria-label="Zoom out" title="Zoom out" onClick={onZoomOut} className={TOOL_BUTTON_CLASS}>
          <Minus size={16} strokeWidth={1.8} aria-hidden="true" />
        </button>
        <span className="hidden h-px w-5 self-center bg-white/10 desk:block" aria-hidden="true" />
        <button
          type="button"
          aria-label={autoRotate ? 'Pause auto-rotation' : 'Start auto-rotation'}
          aria-pressed={autoRotate}
          title={autoRotate ? 'Pause auto-rotation' : 'Auto-rotate'}
          onClick={onToggleAutoRotate}
          className={cn(
            TOOL_BUTTON_CLASS,
            autoRotate &&
              'border-electric/50 bg-electric/20 text-white shadow-[0_0_26px_-6px_rgba(47,141,255,0.95)] hover:bg-electric/25',
          )}
        >
          <RotateCw
            size={15}
            strokeWidth={1.8}
            aria-hidden="true"
            className={cn(autoRotate && 'animate-[spin_5s_linear_infinite]')}
          />
        </button>
        <button type="button" aria-label="Reset view" title="Reset view" onClick={onReset} className={TOOL_BUTTON_CLASS}>
          <RotateCcw size={15} strokeWidth={1.8} aria-hidden="true" />
        </button>
        </div>
      </div>
    </>
  )
}
