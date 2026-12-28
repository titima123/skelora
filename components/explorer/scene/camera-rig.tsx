'use client'

import { OrbitControls } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import gsap from 'gsap'
import { useCallback, useEffect, useRef, type ComponentRef } from 'react'
import * as THREE from 'three'
import type { ViewId } from '@/lib/anatomy'
import { TELEMETRY_EVENT, type CameraTelemetry } from '@/lib/telemetry'

type OrbitControlsRef = ComponentRef<typeof OrbitControls>

interface OrbitState {
  theta: number
  phi: number
  radius: number
  targetY: number
}

export interface ZoomCommand {
  nonce: number
  direction: 1 | -1
}

export interface FocusCommand {
  nonce: number
  offsetY: number
}

interface CameraRigProps {
  view: ViewId
  viewNonce: number
  zoom: ZoomCommand
  resetNonce: number
  focus: FocusCommand
  autoRotate: boolean
  reducedMotion: boolean
  onUserInteract: () => void
  onReady?: () => void
}

const BASE_RADIUS = 3.88
const DEFAULT_PHI = Math.PI / 2 - 0.03
const MIN_RADIUS = 1.95
const MAX_RADIUS = 6.2
const TELEMETRY_INTERVAL = 0.12

const VIEW_THETA: Record<ViewId, number> = {
  front: 0,
  back: Math.PI,
  left: Math.PI / 2,
  right: -Math.PI / 2,
}

function nearestAngle(current: number, base: number) {
  return base + Math.round((current - base) / (Math.PI * 2)) * Math.PI * 2
}

function telemetryAngle(theta: number) {
  const degrees = THREE.MathUtils.radToDeg(theta) % 360
  return Math.round(degrees < 0 ? degrees + 360 : degrees) % 360
}

export function CameraRig({
  view,
  viewNonce,
  zoom,
  resetNonce,
  focus,
  autoRotate,
  reducedMotion,
  onUserInteract,
  onReady,
}: CameraRigProps) {
  const controlsRef = useRef<OrbitControlsRef>(null)
  const orbitRef = useRef<OrbitState>({
    theta: 0,
    phi: DEFAULT_PHI,
    radius: BASE_RADIUS,
    targetY: 0,
  })
  const animatingRef = useRef(false)
  const introDoneRef = useRef(false)
  const focusOffsetRef = useRef(0)
  const autoRotateRef = useRef(autoRotate)
  const reducedMotionRef = useRef(reducedMotion)

  const lastViewNonce = useRef(viewNonce)
  const lastZoomNonce = useRef(zoom.nonce)
  const lastResetNonce = useRef(resetNonce)
  const lastFocusNonce = useRef(focus.nonce)
  const telemetryClock = useRef(0)

  const scratch = useRef({
    target: new THREE.Vector3(),
    offset: new THREE.Vector3(),
  })

  const applyOrbit = useCallback((state: OrbitState) => {
    const controls = controlsRef.current
    if (!controls) return

    const camera = controls.object
    const target = scratch.current.target.set(0, state.targetY, 0)
    const sinPhi = Math.sin(state.phi)

    camera.position.set(
      state.radius * sinPhi * Math.sin(state.theta),
      state.targetY + state.radius * Math.cos(state.phi),
      state.radius * sinPhi * Math.cos(state.theta),
    )
    camera.lookAt(target)
    controls.target.copy(target)
  }, [])

  const syncFromCamera = useCallback(() => {
    const controls = controlsRef.current
    if (!controls) return

    const offset = scratch.current.offset.copy(controls.object.position).sub(controls.target)
    const radius = Math.max(offset.length(), 0.0001)
    const state = orbitRef.current

    state.radius = radius
    state.theta = Math.atan2(offset.x, offset.z)
    state.phi = Math.acos(THREE.MathUtils.clamp(offset.y / radius, -1, 1))
    state.targetY = controls.target.y
  }, [])

  const finishTween = useCallback(() => {
    animatingRef.current = false

    const controls = controlsRef.current
    if (!controls) return

    controls.enabled = true
    syncFromCamera()
    controls.update()
    controls.autoRotate = autoRotateRef.current && !reducedMotionRef.current

    if (!introDoneRef.current) {
      introDoneRef.current = true
      onReady?.()
    }
  }, [onReady, syncFromCamera])

  const startTween = useCallback(
    (targets: Partial<OrbitState>, duration: number, ease = 'power3.inOut') => {
      const controls = controlsRef.current
      if (!controls) return

      if (!animatingRef.current) {
        // Apply and clear any leftover orbit momentum so the tween lands exactly on its target.
        controls.enableDamping = false
        controls.update()
        controls.enableDamping = true
        syncFromCamera()
      }

      gsap.killTweensOf(orbitRef.current)
      animatingRef.current = true
      controls.enabled = false
      controls.autoRotate = false

      gsap.to(orbitRef.current, {
        ...targets,
        duration: Math.max(duration, 0.01),
        ease,
        overwrite: true,
        onUpdate: () => applyOrbit(orbitRef.current),
        onComplete: finishTween,
      })
    },
    [applyOrbit, finishTween, syncFromCamera],
  )

  useEffect(() => {
    reducedMotionRef.current = reducedMotion
  }, [reducedMotion])

  useEffect(() => {
    autoRotateRef.current = autoRotate
    const controls = controlsRef.current
    if (controls && !animatingRef.current) {
      controls.autoRotate = autoRotate && !reducedMotionRef.current
    }
  }, [autoRotate, reducedMotion])

  // Opening cinematic: the camera glides in from a three-quarter angle.
  useEffect(() => {
    const controls = controlsRef.current
    if (!controls) return

    orbitRef.current = {
      theta: -0.68,
      phi: DEFAULT_PHI - 0.12,
      radius: BASE_RADIUS + 0.85,
      targetY: 0,
    }
    applyOrbit(orbitRef.current)

    const immediate = reducedMotionRef.current
    animatingRef.current = true
    controls.enabled = false
    controls.autoRotate = false

    const tween = gsap.to(orbitRef.current, {
      theta: 0,
      phi: DEFAULT_PHI,
      radius: BASE_RADIUS,
      targetY: 0,
      duration: immediate ? 0.02 : 2.6,
      delay: immediate ? 0 : 0.18,
      ease: 'power3.inOut',
      onUpdate: () => applyOrbit(orbitRef.current),
      onComplete: finishTween,
    })

    return () => {
      tween.kill()
    }
  }, [applyOrbit, finishTween])

  useEffect(() => {
    if (lastViewNonce.current === viewNonce) return
    lastViewNonce.current = viewNonce

    const theta = nearestAngle(orbitRef.current.theta, VIEW_THETA[view])
    const radius = THREE.MathUtils.clamp(orbitRef.current.radius, BASE_RADIUS * 0.86, BASE_RADIUS * 1.12)

    startTween(
      { theta, phi: DEFAULT_PHI, radius, targetY: focusOffsetRef.current },
      reducedMotionRef.current ? 0.01 : 1.35,
    )
  }, [startTween, view, viewNonce])

  useEffect(() => {
    if (lastZoomNonce.current === zoom.nonce) return
    lastZoomNonce.current = zoom.nonce

    const factor = zoom.direction === 1 ? 0.8 : 1.25
    const radius = THREE.MathUtils.clamp(orbitRef.current.radius * factor, MIN_RADIUS, MAX_RADIUS)

    startTween({ radius }, reducedMotionRef.current ? 0.01 : 0.55, 'power2.out')
  }, [startTween, zoom])

  useEffect(() => {
    if (lastResetNonce.current === resetNonce) return
    lastResetNonce.current = resetNonce

    focusOffsetRef.current = 0
    startTween(
      {
        theta: nearestAngle(orbitRef.current.theta, 0),
        phi: DEFAULT_PHI,
        radius: BASE_RADIUS,
        targetY: 0,
      },
      reducedMotionRef.current ? 0.01 : 1.3,
    )
  }, [resetNonce, startTween])

  useEffect(() => {
    if (lastFocusNonce.current === focus.nonce) return
    lastFocusNonce.current = focus.nonce
    focusOffsetRef.current = focus.offsetY

    startTween({ targetY: focus.offsetY }, reducedMotionRef.current ? 0.01 : 0.9)
  }, [focus, startTween])

  useFrame((_, delta) => {
    const controls = controlsRef.current
    if (!controls) return

    if (!animatingRef.current) {
      syncFromCamera()
    }

    telemetryClock.current += delta
    if (telemetryClock.current >= TELEMETRY_INTERVAL) {
      telemetryClock.current = 0
      const state = orbitRef.current

      const detail: CameraTelemetry = {
        az: telemetryAngle(state.theta),
        el: Math.round(90 - THREE.MathUtils.radToDeg(state.phi)),
        zoom: Number((BASE_RADIUS / state.radius).toFixed(2)),
      }
      window.dispatchEvent(new CustomEvent<CameraTelemetry>(TELEMETRY_EVENT, { detail }))
    }
  })

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enablePan={false}
      enableDamping
      dampingFactor={0.075}
      rotateSpeed={0.62}
      zoomSpeed={0.8}
      minDistance={MIN_RADIUS}
      maxDistance={MAX_RADIUS}
      minPolarAngle={0.35}
      maxPolarAngle={Math.PI - 0.42}
      autoRotate={false}
      autoRotateSpeed={1.4}
      target={[0, 0, 0]}
      onStart={onUserInteract}
    />
  )
}
