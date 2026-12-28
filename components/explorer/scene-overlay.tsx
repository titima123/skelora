'use client'

import { useEffect, useState } from 'react'
import { VIEW_BY_ID, type ViewId } from '@/lib/anatomy'
import { TELEMETRY_EVENT, type CameraTelemetry } from '@/lib/telemetry'
import { cn } from '@/lib/utils'

export function TelemetryHud({ view }: { view: ViewId }) {
  const [telemetry, setTelemetry] = useState<CameraTelemetry>({ az: 0, el: 2, zoom: 1 })

  useEffect(() => {
    const handleTelemetry = (event: Event) => {
      const detail = (event as CustomEvent<CameraTelemetry>).detail
      if (detail) setTelemetry(detail)
    }

    window.addEventListener(TELEMETRY_EVENT, handleTelemetry)
    return () => window.removeEventListener(TELEMETRY_EVENT, handleTelemetry)
  }, [])

  const elevationSign = telemetry.el >= 0 ? '+' : '−'
  const elevation = String(Math.abs(telemetry.el)).padStart(2, '0')

  return (
    <div
      data-anim="hud"
      className="pointer-events-none absolute left-4 top-4 z-10 select-none sm:left-6 sm:top-5 desk:left-8 desk:top-7"
      style={{ textShadow: '0 1px 16px rgba(3, 6, 12, 0.92)' }}
    >
      <div className="hidden items-center gap-2 sm:flex">
        <span
          className="soft-pulse h-1.5 w-1.5 rounded-full bg-electric shadow-[0_0_10px_2px_rgba(47,141,255,0.9)]"
          aria-hidden="true"
        />
        <p className="text-[9px] font-medium uppercase tracking-[0.26em] text-muted-foreground sm:text-[9.5px]">
          Live 3D · Human skeleton
        </p>
      </div>
      <h2 className="mt-2.5 font-display text-[19px] font-medium leading-none tracking-[-0.015em] text-white/95 sm:text-[22px] desk:text-[25px]">
        {VIEW_BY_ID[view].technical}
        <span className="font-normal text-white/40"> view</span>
      </h2>
      <p className="mt-2 font-display text-[9px] tabular-nums uppercase tracking-[0.16em] text-muted-foreground/80 sm:mt-2.5 sm:text-[9.5px]">
        AZ {String(telemetry.az).padStart(3, '0')}° <span className="text-white/20">/</span> EL {elevationSign}
        {elevation}° <span className="text-white/20">/</span> {telemetry.zoom.toFixed(2)}×
      </p>
    </div>
  )
}

export function InteractionHint({ visible }: { visible: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute bottom-[5.75rem] left-7 z-10 hidden items-center gap-3 transition-opacity duration-700 min-[1280px]:flex',
        visible ? 'opacity-100' : 'opacity-0',
      )}
    >
      <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.09] bg-[#070a10]/60 backdrop-blur-md">
        <svg width="13" height="17" viewBox="0 0 13 17" fill="none" aria-hidden="true">
          <rect x="0.75" y="0.75" width="11.5" height="15.5" rx="5.75" stroke="currentColor" strokeWidth="1.1" className="text-white/45" />
          <path d="M6.5 3.6V6.2" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" className="text-electric-soft" />
        </svg>
      </span>
      <div className="leading-tight">
        <p className="text-[9.5px] font-medium uppercase tracking-[0.22em] text-muted-foreground">
          Drag to orbit · Scroll to zoom
        </p>
        <p className="mt-1 text-[10.5px] text-muted-foreground/65">
          Click any bone to inspect it
        </p>
      </div>
    </div>
  )
}
