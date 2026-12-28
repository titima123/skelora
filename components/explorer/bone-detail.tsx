'use client'

import { Activity, ChevronLeft, ChevronRight, MapPin } from 'lucide-react'
import gsap from 'gsap'
import { useEffect, useMemo, useRef } from 'react'
import {
  BONES,
  BONE_BY_ID,
  REGION_BY_ID,
  getBoneNeighbors,
  padIndex,
  type Bone,
} from '@/lib/anatomy'
import { cn } from '@/lib/utils'

interface BoneDetailProps {
  selectedId: string | null
  reducedMotion: boolean
  onSelect: (id: string, focus: boolean) => void
}

export function BoneDetailPanel({ selectedId, reducedMotion, onSelect }: BoneDetailProps) {
  const bone = selectedId ? BONE_BY_ID[selectedId] ?? null : null
  const neighbors = selectedId ? getBoneNeighbors(selectedId) : null

  return (
    <aside
      data-anim="right"
      aria-label="Selected bone profile"
      className="rail-surface relative z-20 hidden w-[392px] shrink-0 flex-col border-l border-white/[0.06] desk:flex xl:w-[420px]"
    >
      <div
        className="h-px w-full shrink-0 bg-gradient-to-r from-transparent via-electric/60 to-transparent"
        aria-hidden="true"
      />
      <div className="min-h-0 flex-1">
        <BoneDetailContent
          bone={bone}
          previous={neighbors?.previous ?? null}
          next={neighbors?.next ?? null}
          reducedMotion={reducedMotion}
          onSelect={onSelect}
        />
      </div>
    </aside>
  )
}

interface BoneDetailContentProps {
  bone: Bone | null
  previous: Bone | null
  next: Bone | null
  reducedMotion: boolean
  onSelect: (id: string, focus: boolean) => void
}

export function BoneDetailContent({
  bone,
  previous,
  next,
  reducedMotion,
  onSelect,
}: BoneDetailContentProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const boneId = bone?.id ?? null

  useEffect(() => {
    const root = rootRef.current
    if (!root) return

    const scroller = root.querySelector<HTMLElement>('[data-detail-scroller]')
    if (scroller) scroller.scrollTop = 0

    const items = root.querySelectorAll<HTMLElement>('[data-reveal]')
    if (items.length === 0) return

    if (reducedMotion) {
      gsap.set(items, { clearProps: 'opacity,transform' })
      return
    }

    const tween = gsap.fromTo(
      items,
      { y: 12, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.55,
        stagger: 0.045,
        ease: 'power3.out',
        overwrite: true,
        clearProps: 'opacity,transform',
      },
    )

    return () => {
      tween.kill()
    }
  }, [boneId, reducedMotion])

  const facts = useMemo(() => bone?.facts ?? [], [bone])

  if (!bone) {
    return (
      <div ref={rootRef} className="flex h-full flex-col items-center justify-center px-8 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/[0.08] bg-white/[0.03]">
          <Activity size={20} strokeWidth={1.6} className="text-electric-soft" aria-hidden="true" />
        </div>
        <p className="mt-5 font-display text-[18px] font-medium text-white">Select a bone</p>
        <p className="mt-2 max-w-[250px] text-[13px] leading-relaxed text-muted-foreground">
          Click any bone in the 3D model or choose one from the index to study its profile.
        </p>
      </div>
    )
  }

  return (
    <div ref={rootRef} className="flex h-full min-h-0 flex-col">
      <div className="relative flex min-h-0 flex-1 flex-col">
      <div
        data-detail-scroller
        className="scroll-slim relative min-h-0 flex-1 overflow-y-auto px-7 pb-10 pt-6 xl:px-9"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-1 top-2 select-none font-display text-[150px] font-semibold leading-none tracking-[-0.07em] text-white/[0.028]"
        >
          {padIndex(bone.index)}
        </span>

        <div className="relative">
          <div data-reveal className="flex items-center justify-between gap-4">
            <span className="text-[9.5px] font-medium uppercase tracking-[0.26em] text-muted-foreground">
              {bone.group}
            </span>
            <span className="shrink-0 font-display text-[10px] tabular-nums tracking-[0.18em] text-muted-foreground">
              <span className="text-electric-soft">{padIndex(bone.index)}</span>
              <span className="text-muted-foreground/45"> / {BONES.length}</span>
            </span>
          </div>

          <div data-reveal className="mt-5 flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-2 rounded-full border border-electric/30 bg-electric/10 px-3 py-1 text-[9.5px] font-medium uppercase tracking-[0.18em] text-electric-soft">
              <span
                className="h-1 w-1 rounded-full bg-electric shadow-[0_0_8px_2px_rgba(47,141,255,0.85)]"
                aria-hidden="true"
              />
              {bone.division.replace(' skeleton', '')}
            </span>
            <span className="rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1 text-[9.5px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
              {REGION_BY_ID[bone.region].label}
            </span>
            {bone.side !== 'midline' ? (
              <span className="rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1 text-[9.5px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
                {bone.sideLabel}
              </span>
            ) : null}
          </div>

          <h1
            data-reveal
            className="mt-5 text-balance font-display text-[34px] font-medium leading-[1.06] tracking-[-0.025em] text-white xl:text-[40px]"
          >
            {bone.name}
          </h1>

          <p data-reveal className="mt-2.5 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
            <span className="font-display text-[15px] font-normal italic tracking-[0.01em] text-electric-soft">
              {bone.latin}
            </span>
            {bone.aka ? (
              <span className="text-[11.5px] text-muted-foreground">also “{bone.aka}”</span>
            ) : null}
          </p>

          <div
            data-reveal
            className="mt-6 h-px w-full bg-gradient-to-r from-electric/60 via-white/10 to-transparent"
            aria-hidden="true"
          />

          <p
            data-reveal
            className="mt-6 text-balance font-display text-[16px] font-normal leading-[1.5] text-white/90"
          >
            {bone.tagline}
          </p>
          <p data-reveal className="mt-3 text-pretty text-[13.5px] leading-[1.75] text-[#aeb8c7]">
            {bone.description}
          </p>

          <dl data-reveal className="mt-7 flex flex-col gap-5">
            <div className="flex gap-4">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.03] text-electric-soft">
                <MapPin size={15} strokeWidth={1.7} aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <dt className="text-[9.5px] font-medium uppercase tracking-[0.24em] text-muted-foreground">
                  Location
                </dt>
                <dd className="mt-1.5 text-pretty text-[13px] leading-[1.7] text-[#d3d9e3]">
                  {bone.location}
                </dd>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.03] text-electric-soft">
                <Activity size={15} strokeWidth={1.7} aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <dt className="text-[9.5px] font-medium uppercase tracking-[0.24em] text-muted-foreground">
                  Function
                </dt>
                <dd className="mt-1.5 text-pretty text-[13px] leading-[1.7] text-[#d3d9e3]">
                  {bone.function}
                </dd>
              </div>
            </div>
          </dl>

          <div data-reveal className="mt-7">
            <h2 className="text-[9.5px] font-medium uppercase tracking-[0.24em] text-muted-foreground">
              Key facts
            </h2>
            <dl className="mt-3 flex flex-col divide-y divide-white/[0.06] overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.022]">
              {facts.map((fact) => (
                <div key={fact.label} className="flex flex-col gap-1 px-4 py-3">
                  <dt className="text-[9.5px] font-medium uppercase tracking-[0.18em] text-muted-foreground/85">
                    {fact.label}
                  </dt>
                  <dd className="text-[12.5px] font-medium leading-snug tracking-[0.005em] text-[#e6eaf1]">
                    {fact.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#070a0f] via-[#070a0f]/65 to-transparent"
      />
      </div>

      <div
        className="shrink-0 border-t border-white/[0.06] bg-[#070a0f] px-7 pt-4 xl:px-9"
        style={{ paddingBottom: 'max(1rem, env(safe-area-inset-bottom))' }}
      >
        <div className="flex items-stretch gap-2.5">
          <NavButton direction="previous" bone={previous} onSelect={onSelect} />
          <NavButton direction="next" bone={next} onSelect={onSelect} />
        </div>
      </div>
    </div>
  )
}

function NavButton({
  direction,
  bone,
  onSelect,
}: {
  direction: 'previous' | 'next'
  bone: Bone | null
  onSelect: (id: string, focus: boolean) => void
}) {
  const isNext = direction === 'next'

  if (!bone) {
    return <div className="flex-1 rounded-xl border border-white/[0.05] bg-white/[0.015]" aria-hidden="true" />
  }

  return (
    <button
      type="button"
      onClick={() => onSelect(bone.id, true)}
      aria-label={`${isNext ? 'Next' : 'Previous'} bone: ${bone.fullName}`}
      className={cn(
        'group flex min-w-0 flex-1 items-center gap-2.5 rounded-xl border border-white/[0.07] bg-white/[0.025] px-3 py-2.5 transition-all duration-300 hover:border-electric/35 hover:bg-electric/[0.07] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric/60',
        isNext && 'flex-row-reverse text-right',
      )}
    >
      {isNext ? (
        <ChevronRight
          size={15}
          strokeWidth={1.7}
          aria-hidden="true"
          className="shrink-0 text-muted-foreground transition-transform duration-300 group-hover:translate-x-0.5 group-hover:text-electric-soft"
        />
      ) : (
        <ChevronLeft
          size={15}
          strokeWidth={1.7}
          aria-hidden="true"
          className="shrink-0 text-muted-foreground transition-transform duration-300 group-hover:-translate-x-0.5 group-hover:text-electric-soft"
        />
      )}
      <span className="min-w-0 flex-1">
        <span className="block text-[8.5px] font-medium uppercase tracking-[0.22em] text-muted-foreground">
          {isNext ? 'Next' : 'Previous'}
        </span>
        <span className="mt-1 block truncate text-[12px] font-medium text-[#e8edf5] transition-colors group-hover:text-white">
          {bone.fullName}
        </span>
      </span>
    </button>
  )
}
