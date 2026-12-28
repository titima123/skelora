'use client'

import { useProgress } from '@react-three/drei'
import gsap from 'gsap'
import { Bone } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

interface LoadingOverlayProps {
  reducedMotion: boolean
  onReveal: () => void
}

export function LoadingOverlay({ reducedMotion, onReveal }: LoadingOverlayProps) {
  const { progress, active } = useProgress()
  const [minElapsed, setMinElapsed] = useState(false)
  const [fallback, setFallback] = useState(false)
  const [gone, setGone] = useState(false)

  const rootRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const startedRef = useRef(false)
  const revealedRef = useRef(false)

  useEffect(() => {
    const minTimer = window.setTimeout(() => setMinElapsed(true), 650)
    const fallbackTimer = window.setTimeout(() => setFallback(true), 12000)
    return () => {
      window.clearTimeout(minTimer)
      window.clearTimeout(fallbackTimer)
    }
  }, [])

  const ready = (progress >= 100 && !active) || fallback

  useEffect(() => {
    if (!ready || !minElapsed || startedRef.current) return
    startedRef.current = true

    const root = rootRef.current
    const content = contentRef.current

    const announce = () => {
      if (revealedRef.current) return
      revealedRef.current = true
      onReveal()
    }

    if (!root || !content || reducedMotion) {
      announce()
      setGone(true)
      return
    }

    const timeline = gsap.timeline({
      onComplete: () => setGone(true),
    })

    timeline.to(content, { opacity: 0, y: -14, duration: 0.38, ease: 'power2.in' }, 0)
    timeline.to(
      root,
      {
        yPercent: -100,
        duration: 1.05,
        ease: 'power4.inOut',
        onStart: announce,
      },
      0.14,
    )
  }, [minElapsed, onReveal, ready, reducedMotion])

  if (gone) return null

  const percent = Math.min(100, Math.max(0, Math.round(progress)))

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-[#040506]"
      role="status"
      aria-live="polite"
      aria-label={`Loading 3D skeleton, ${percent}%`}
    >
      <div className="scene-backdrop absolute inset-0 opacity-90" aria-hidden="true" />
      <div
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-electric/70 to-transparent"
        aria-hidden="true"
      />

      <div ref={contentRef} className="relative z-10 flex w-[min(86vw,340px)] flex-col items-center text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-electric/35 bg-electric/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_0_50px_-10px_rgba(47,141,255,0.8)]">
          <Bone size={28} strokeWidth={1.6} className="text-electric-soft" aria-hidden="true" />
        </div>

        <p className="mt-6 pl-[0.42em] font-display text-[26px] font-semibold tracking-[0.42em] text-white">
          OSTEON
        </p>
        <p className="mt-3 text-[9.5px] font-medium uppercase tracking-[0.32em] text-muted-foreground">
          Skeletal atlas · 3D specimen
        </p>

        <div className="mt-12 w-full">
          <div className="flex items-end justify-between">
            <span className="text-[9.5px] font-medium uppercase tracking-[0.24em] text-muted-foreground">
              {percent >= 100 ? 'Specimen ready' : 'Preparing specimen'}
            </span>
            <span className="font-display text-[12px] tabular-nums tracking-[0.08em] text-white">
              {String(percent).padStart(3, '0')}
              <span className="text-white/35">%</span>
            </span>
          </div>
          <div className="relative mt-3 h-[2px] w-full overflow-hidden rounded-full bg-white/[0.08]">
            <div
              className="absolute inset-y-0 left-0 rounded-full bg-electric shadow-[0_0_16px_rgba(47,141,255,0.95)] transition-[width] duration-300 ease-out"
              style={{ width: `${Math.max(percent, 6)}%` }}
            />
            <div
              className="load-sweep absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/60 to-transparent"
              aria-hidden="true"
            />
          </div>
        </div>

        <p className="mt-6 text-[10px] leading-relaxed text-muted-foreground/60">
          Real 3D osteology · 37 selectable structures
          <br />
          human-muscle-rig × BodyParts3D · CC BY 4.0
        </p>
      </div>

      <p className="absolute bottom-6 left-6 hidden text-[9px] font-medium uppercase tracking-[0.28em] text-muted-foreground/50 sm:block">
        Interactive anatomy · v1.0
      </p>
      <p className="absolute bottom-6 right-6 hidden text-[9px] font-medium uppercase tracking-[0.28em] text-muted-foreground/50 sm:block">
        WebGL · Real time
      </p>
    </div>
  )
}
