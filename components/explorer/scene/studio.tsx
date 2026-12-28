'use client'

import { ContactShadows, Environment, Lightformer, Sparkles } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'

const FLOOR_Y = -0.872
const ARC_COUNT = 6

interface StudioProps {
  compact: boolean
  reducedMotion: boolean
}

export function Studio({ compact, reducedMotion }: StudioProps) {
  const rotorRef = useRef<THREE.Group>(null)
  const lightRigRef = useRef<THREE.Group>(null)
  const scanRef = useRef<THREE.Mesh>(null)
  const scanMaterialRef = useRef<THREE.MeshBasicMaterial>(null)

  useFrame((state, delta) => {
    // Keep the warm key and blue rim lights relative to the viewer on every side.
    if (lightRigRef.current) {
      const camera = state.camera
      lightRigRef.current.rotation.y = Math.atan2(camera.position.x, camera.position.z)
    }

    if (rotorRef.current) {
      rotorRef.current.rotation.z += delta * (reducedMotion ? 0 : 0.07)
    }

    if (!reducedMotion && scanRef.current && scanMaterialRef.current) {
      const cycle = (state.clock.elapsedTime * 0.085) % 1
      const pingPong = cycle < 0.5 ? cycle * 2 : (1 - cycle) * 2
      const eased = pingPong * pingPong * (3 - 2 * pingPong)

      scanRef.current.position.y = -0.84 + eased * 1.66
      scanRef.current.scale.setScalar(1 - eased * 0.16)
      scanMaterialRef.current.opacity = Math.sin(eased * Math.PI) * 0.3
    }
  })

  return (
    <>
      <ambientLight intensity={0.1} color="#cfe0ff" />

      <Environment resolution={256} frames={1} environmentIntensity={0.38}>
        <Lightformer
          form="rect"
          intensity={4.5}
          color="#fff3e0"
          position={[0, 4, 2]}
          scale={[5, 4, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#e6f0ff"
          position={[3.5, 1.2, 3]}
          scale={[2, 5, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={5}
          color="#2e8bff"
          position={[-4, 1.5, -1.5]}
          scale={[2, 6, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={3.4}
          color="#69b6ff"
          position={[4, 0.8, -3]}
          scale={[2, 6, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="ring"
          intensity={2.2}
          color="#2e8bff"
          position={[0, -1.5, -4]}
          scale={3.5}
          target={[0, 0, 0]}
        />
      </Environment>

      <group ref={lightRigRef}>
        <directionalLight position={[2.4, 3.6, 3.2]} intensity={1.85} color="#fff1da" />
        <directionalLight position={[-2.8, 2.2, 2.6]} intensity={0.55} color="#dce9ff" />
        <directionalLight position={[-3.2, 1.6, -2.6]} intensity={2.6} color="#2f8cff" />
        <directionalLight position={[3.2, 0.9, -2.8]} intensity={2} color="#6cb8ff" />
        <pointLight position={[0, -0.55, 0.95]} intensity={0.5} distance={3.2} color="#3b95ff" />
      </group>

      <Sparkles
        count={compact ? 22 : 46}
        scale={[2.8, 2.5, 2]}
        position={[0, 0.2, -0.45]}
        size={compact ? 1.2 : 1.6}
        speed={reducedMotion ? 0 : 0.22}
        opacity={0.38}
        color="#5aa9ff"
        noise={0.6}
      />

      <ContactShadows
        position={[0, FLOOR_Y + 0.006, 0]}
        opacity={0.82}
        scale={2.6}
        blur={2.4}
        far={2.2}
        resolution={compact ? 256 : 512}
        frames={1}
        color="#000000"
      />

      <mesh rotation-x={-Math.PI / 2} position={[0, FLOOR_Y, 0]}>
        <circleGeometry args={[1.16, 96]} />
        <meshStandardMaterial
          color="#070b12"
          metalness={0.55}
          roughness={compact ? 0.3 : 0.24}
          envMapIntensity={0.85}
        />
      </mesh>

      <group position={[0, FLOOR_Y + 0.004, 0]} rotation-x={-Math.PI / 2}>
        <mesh>
          <ringGeometry args={[1.152, 1.16, 160]} />
          <meshBasicMaterial
            color="#3d98ff"
            transparent
            opacity={0.6}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
        <mesh>
          <ringGeometry args={[1.245, 1.249, 160]} />
          <meshBasicMaterial
            color="#3d98ff"
            transparent
            opacity={0.16}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
        <group ref={rotorRef}>
          {Array.from({ length: ARC_COUNT }, (_, index) => (
            <mesh key={index} rotation-z={(index * Math.PI * 2) / ARC_COUNT}>
              <ringGeometry args={[1.32, 1.336, 24, 1, 0, 0.38]} />
              <meshBasicMaterial
                color="#4ea3ff"
                transparent
                opacity={0.42}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
                toneMapped={false}
              />
            </mesh>
          ))}
        </group>
      </group>

      <mesh
        ref={scanRef}
        rotation-x={-Math.PI / 2}
        position={[0, -0.84, 0]}
        renderOrder={12}
        visible={!reducedMotion}
      >
        <ringGeometry args={[0.56, 0.566, 128]} />
        <meshBasicMaterial
          ref={scanMaterialRef}
          color="#4da3ff"
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
    </>
  )
}
