import { Float } from '@react-three/drei'
import { Canvas, useFrame } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import WebGLErrorBoundary from './WebGLErrorBoundary'

function IndustrialWirePlates({ pointerRef }) {
  const groupRef = useRef(null)

  useFrame((state, delta) => {
    if (!groupRef.current) return
    const targetY = state.clock.elapsedTime * 0.16 + pointerRef.current.x * 0.35
    const targetX = Math.sin(state.clock.elapsedTime * 0.45) * 0.1 + pointerRef.current.y * 0.22
    groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetY, Math.min(1, delta * 3.5))
    groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetX, Math.min(1, delta * 3.5))
  })

  return (
    <group ref={groupRef} position={[-0.1, 0, -1.2]}>
      <Float speed={1.5} rotationIntensity={0.22} floatIntensity={0.3}>
        {/* Outer Neon Acid Lime octagonal plate wireframe */}
        <mesh rotation={[0.35, 0.4, 0]}>
          <torusGeometry args={[1.95, 0.03, 8, 8]} />
          <meshBasicMaterial color="#B6FF00" wireframe transparent opacity={0.22} />
        </mesh>

        {/* Inner industrial steel hub */}
        <mesh rotation={[-0.25, 0.6, 0.2]}>
          <torusGeometry args={[1.25, 0.03, 8, 12]} />
          <meshBasicMaterial color="#E7E7E4" wireframe transparent opacity={0.14} />
        </mesh>

        {/* Barbell sleeve cylinder wireframe */}
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.14, 0.14, 3.8, 12, 1, true]} />
          <meshBasicMaterial color="#B6FF00" wireframe transparent opacity={0.18} />
        </mesh>
      </Float>
    </group>
  )
}

export default function HeroThreeBackdrop() {
  const pointerRef = useRef({ x: 0, y: 0 })

  useEffect(() => {
    const onPointerMove = (e) => {
      pointerRef.current.x = (e.clientX / window.innerWidth - 0.5) * 2
      pointerRef.current.y = (e.clientY / window.innerHeight - 0.5) * 2
    }
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    return () => window.removeEventListener('pointermove', onPointerMove)
  }, [])

  return (
    <WebGLErrorBoundary fallback={null}>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 opacity-80"
      >
        <Canvas
          camera={{ position: [0, 0, 6], fov: 45 }}
          dpr={[1, 1.5]}
          gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
        >
          <IndustrialWirePlates pointerRef={pointerRef} />
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  )
}
