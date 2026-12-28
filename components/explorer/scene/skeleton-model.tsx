'use client'

import { Billboard, Line, useGLTF } from '@react-three/drei'
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import gsap from 'gsap'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { BONE_BY_ID, MODEL_CENTER_Y, type Bone } from '@/lib/anatomy'
import { CALLOUT_EVENT, type CalloutScreenPosition } from '@/lib/telemetry'

export const SKELETON_MODEL_URL = '/models/skeleton.glb'

type BoneVisualState = 'selected' | 'hovered' | 'dimmed' | 'default'

interface BonePalette {
  color: THREE.Color
  emissive: THREE.Color
  emissiveIntensity: number
  roughness: number
  metalness: number
  envMapIntensity: number
}

const PALETTE: Record<BoneVisualState, BonePalette> = {
  default: {
    color: new THREE.Color('#e9dfcb'),
    emissive: new THREE.Color('#000000'),
    emissiveIntensity: 0,
    roughness: 0.5,
    metalness: 0.02,
    envMapIntensity: 0.75,
  },
  dimmed: {
    color: new THREE.Color('#b4aea1'),
    emissive: new THREE.Color('#000000'),
    emissiveIntensity: 0,
    roughness: 0.62,
    metalness: 0.02,
    envMapIntensity: 0.52,
  },
  hovered: {
    color: new THREE.Color('#fff9ee'),
    emissive: new THREE.Color('#6fb2ff'),
    emissiveIntensity: 0.3,
    roughness: 0.36,
    metalness: 0.04,
    envMapIntensity: 1,
  },
  selected: {
    color: new THREE.Color('#2f8dff'),
    emissive: new THREE.Color('#0b5cff'),
    emissiveIntensity: 0.5,
    roughness: 0.25,
    metalness: 0.24,
    envMapIntensity: 1.15,
  },
}

interface SkeletonModelProps {
  selectedId: string | null
  hoveredId: string | null
  showCallout: boolean
  reducedMotion: boolean
  onSelect: (id: string) => void
  onHover: (id: string) => void
  onHoverEnd: (id: string) => void
}

export function SkeletonModel({
  selectedId,
  hoveredId,
  showCallout,
  reducedMotion,
  onSelect,
  onHover,
  onHoverEnd,
}: SkeletonModelProps) {
  const { scene } = useGLTF(SKELETON_MODEL_URL)
  const groupRef = useRef<THREE.Group>(null)

  const parts = useMemo(() => {
    const list: Array<{ id: string; geometry: THREE.BufferGeometry }> = []

    scene.traverse((child) => {
      const mesh = child as THREE.Mesh
      if (mesh.isMesh && mesh.name) {
        list.push({ id: mesh.name, geometry: mesh.geometry.clone() })
      }
    })

    return list
  }, [scene])

  const selectedBone = selectedId ? BONE_BY_ID[selectedId] ?? null : null

  useEffect(() => {
    if (!hoveredId) return
    const previousCursor = document.body.style.cursor
    document.body.style.cursor = 'pointer'
    return () => {
      document.body.style.cursor = previousCursor
    }
  }, [hoveredId])

  useEffect(() => {
    const group = groupRef.current
    if (!group) return

    if (reducedMotion) {
      group.position.y = -MODEL_CENTER_Y
      group.scale.setScalar(1)
      return
    }

    const context = gsap.context(() => {
      gsap.fromTo(
        group.position,
        { y: -MODEL_CENTER_Y - 0.06 },
        { y: -MODEL_CENTER_Y, duration: 2.4, delay: 0.15, ease: 'power3.out' },
      )
      gsap.fromTo(
        group.scale,
        { x: 0.93, y: 0.93, z: 0.93 },
        { x: 1, y: 1, z: 1, duration: 2.6, delay: 0.15, ease: 'power3.out' },
      )
    })

    return () => context.revert()
  }, [reducedMotion])

  return (
    <>
      <group ref={groupRef} position={[0, -MODEL_CENTER_Y, 0]}>
        {parts.map((part) => {
          const state: BoneVisualState =
            part.id === selectedId
              ? 'selected'
              : part.id === hoveredId
                ? 'hovered'
                : selectedId
                  ? 'dimmed'
                  : 'default'

          return (
            <BoneMesh
              key={part.id}
              id={part.id}
              geometry={part.geometry}
              state={state}
              onSelect={onSelect}
              onHover={onHover}
              onHoverEnd={onHoverEnd}
            />
          )
        })}
      </group>

      {showCallout && selectedBone ? <SelectionCallout key={selectedBone.id} bone={selectedBone} /> : null}
    </>
  )
}

interface BoneMeshProps {
  id: string
  geometry: THREE.BufferGeometry
  state: BoneVisualState
  onSelect: (id: string) => void
  onHover: (id: string) => void
  onHoverEnd: (id: string) => void
}

function BoneMesh({ id, geometry, state, onSelect, onHover, onHoverEnd }: BoneMeshProps) {
  const materialRef = useRef<THREE.MeshStandardMaterial>(null)

  useFrame((_, delta) => {
    const material = materialRef.current
    if (!material) return

    const target = PALETTE[state]
    const alpha = 1 - Math.exp(-(state === 'selected' ? 7 : state === 'hovered' ? 10 : 5) * Math.min(delta, 0.05))

    material.color.lerp(target.color, alpha)
    material.emissive.lerp(target.emissive, alpha)
    material.emissiveIntensity = THREE.MathUtils.damp(material.emissiveIntensity, target.emissiveIntensity, 7, delta)
    material.roughness = THREE.MathUtils.damp(material.roughness, target.roughness, 6, delta)
    material.metalness = THREE.MathUtils.damp(material.metalness, target.metalness, 6, delta)
    material.envMapIntensity = THREE.MathUtils.damp(material.envMapIntensity, target.envMapIntensity, 6, delta)
  })

  const handleOver = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation()
    onHover(id)
  }

  const handleOut = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation()
    onHoverEnd(id)
  }

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation()
    if (event.delta > 5) return
    onSelect(id)
  }

  return (
    <mesh
      name={id}
      geometry={geometry}
      onPointerOver={handleOver}
      onPointerOut={handleOut}
      onClick={handleClick}
    >
      <meshStandardMaterial
        ref={materialRef}
        color="#e9dfcb"
        emissive="#000000"
        emissiveIntensity={0}
        roughness={0.5}
        metalness={0.02}
        envMapIntensity={0.75}
      />
    </mesh>
  )
}

function SelectionCallout({ bone }: { bone: Bone }) {
  const ringRef = useRef<THREE.Mesh>(null)
  const anchor = useMemo(
    () => new THREE.Vector3(bone.anchor.x, bone.anchor.y - MODEL_CENTER_Y, bone.anchor.z),
    [bone.anchor.x, bone.anchor.y, bone.anchor.z],
  )
  const side = anchor.x >= 0 ? 1 : -1
  const labelX = anchor.x + side * (Math.abs(anchor.x) > 0.15 ? 0.26 : 0.4)
  const labelY = Math.min(0.7, Math.max(-0.76, anchor.y + 0.14))
  const elbow = useMemo(
    () =>
      new THREE.Vector3(
        anchor.x + (labelX - anchor.x) * 0.38,
        anchor.y + (labelY - anchor.y) * 0.6,
        anchor.z,
      ),
    [anchor, labelX, labelY],
  )
  const label = useMemo(() => new THREE.Vector3(labelX, labelY, anchor.z), [anchor.z, labelX, labelY])
  const points = useMemo(() => [anchor, elbow, label], [anchor, elbow, label])

  useFrame((state) => {
    if (!ringRef.current) return
    const scale = 1 + Math.sin(state.clock.elapsedTime * 3.1) * 0.16
    ringRef.current.scale.setScalar(scale)
  })

  return (
    <group>
      <Line
        points={points}
        color="#58abff"
        lineWidth={1.15}
        transparent
        opacity={0.8}
        depthTest={false}
        toneMapped={false}
      />

      <Billboard position={anchor} follow>
        <mesh ref={ringRef} renderOrder={30}>
          <ringGeometry args={[0.02, 0.0245, 48]} />
          <meshBasicMaterial
            color="#67b4ff"
            transparent
            opacity={0.92}
            depthTest={false}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
        <mesh renderOrder={31}>
          <circleGeometry args={[0.0075, 24]} />
          <meshBasicMaterial color="#f2f8ff" depthTest={false} depthWrite={false} toneMapped={false} />
        </mesh>
      </Billboard>

      <CalloutAnchor position={label} />
    </group>
  )
}

/**
 * Projects the 3D end of the leader line into canvas pixels and publishes it
 * for the HTML label rendered beside the canvas, keeping the label crisp and
 * avoiding a nested React root inside the WebGL tree.
 */
function CalloutAnchor({ position }: { position: THREE.Vector3 }) {
  const camera = useThree((state) => state.camera)
  const size = useThree((state) => state.size)
  const projected = useRef(new THREE.Vector3())
  const last = useRef<CalloutScreenPosition>({ x: -9999, y: -9999, visible: false })

  useFrame(() => {
    const point = projected.current.copy(position).project(camera)
    const x = (point.x * 0.5 + 0.5) * size.width
    const y = (-point.y * 0.5 + 0.5) * size.height
    const visible = point.z > -1 && point.z < 1 && Math.abs(point.x) < 1.02 && Math.abs(point.y) < 1.02
    const previous = last.current

    if (
      Math.abs(previous.x - x) < 0.2 &&
      Math.abs(previous.y - y) < 0.2 &&
      previous.visible === visible
    ) {
      return
    }

    last.current = { x, y, visible }
    window.dispatchEvent(new CustomEvent<CalloutScreenPosition>(CALLOUT_EVENT, { detail: last.current }))
  })

  return null
}

useGLTF.preload(SKELETON_MODEL_URL)
