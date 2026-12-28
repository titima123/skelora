'use client'

import { useEffect, useRef } from 'react'
import { padIndex, type Bone } from '@/lib/anatomy'
import { CALLOUT_EVENT, type CalloutScreenPosition } from '@/lib/telemetry'

interface CalloutLabelProps {
  bone: Bone | null
}

/**
 * HTML companion to the in-scene leader line. The 3D side publishes the
 * projected screen position; this element tracks it without React re-renders.
 */
export function CalloutLabel({ bone }: CalloutLabelProps) {
  const anchorRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handlePosition = (event: Event) => {
      const detail = (event as CustomEvent<CalloutScreenPosition>).detail
      const element = anchorRef.current
      if (!detail || !element) return

      element.style.transform = `translate3d(${detail.x.toFixed(1)}px, ${detail.y.toFixed(1)}px, 0) translate(-50%, -50%)`
      element.style.opacity = detail.visible ? '1' : '0'
    }

    window.addEventListener(CALLOUT_EVENT, handlePosition)
    return () => window.removeEventListener(CALLOUT_EVENT, handlePosition)
  }, [])

  if (!bone) return null

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[9] hidden select-none overflow-hidden desk:block"
    >
      <div ref={anchorRef} className="callout-anchor">
        <div
          key={bone.id}
          className="callout-card flex items-center gap-3 whitespace-nowrap rounded-xl border border-[#3f93ff]/30 bg-[#070b12]/88 px-3.5 py-2.5 shadow-[0_12px_40px_-12px_rgba(47,141,255,0.55)] backdrop-blur-md"
        >
          <span className="font-display text-[11px] font-medium tabular-nums tracking-[0.04em] text-[#69b4ff]">
            {padIndex(bone.index)}
          </span>
          <span className="h-6 w-px bg-white/12" aria-hidden="true" />
          <div>
            <p className="font-display text-[13px] font-medium leading-none tracking-[0.01em] text-white">
              {bone.name}
            </p>
            <p className="mt-1.5 text-[9.5px] uppercase leading-none tracking-[0.2em] text-[#8fbdf3]">
              {bone.sideLabel ? `${bone.sideLabel} · ` : ''}
              {bone.latin}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
