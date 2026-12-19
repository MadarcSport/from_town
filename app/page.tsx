'use client'

import { Canvas, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, type RefObject } from 'react'
import { DoubleSide, Vector3, DataTexture, RepeatWrapping } from 'three'
import { buildTown } from '../town'
import { fragmentShader, vertexShader, mountMap } from '../map'

function Town({ overlay }: { overlay: RefObject<HTMLDivElement | null> }) {
  const town = useMemo(() => buildTown(), [])
  const { gl, invalidate } = useThree()
  const atlas = useMemo(() => {
    const texture = new DataTexture(town.shadows, 2048, 2048)
    texture.wrapS = texture.wrapT = RepeatWrapping
    texture.needsUpdate = true
    return texture
  }, [town])
  useEffect(() => () => atlas.dispose(), [atlas])
  const uniforms = useMemo(() => ({
    atlas: { value: atlas }, center: { value: new Vector3() }, view: { value: new Vector3() },
    aspect: { value: 1 }, night: { value: 0 }
  }), [atlas])

  useEffect(() => {
    if (!overlay.current) return
    return mountMap(gl.domElement, overlay.current, town.sites,
      ([x,y,z,a,b,d]: number[], ratio: number, night: number) => {
        uniforms.center.value.set(x,y,z)
        uniforms.view.value.set(a,b,d)
        uniforms.aspect.value = ratio
        uniforms.night.value = night
        gl.setClearAlpha(0)
        invalidate()
      })
  }, [gl, invalidate, overlay, town, uniforms])

  return <mesh frustumCulled={false}>
    <bufferGeometry>
      <bufferAttribute attach="attributes-position" args={[town.points, 3]} />
      <bufferAttribute attach="attributes-tint" args={[town.colors, 4]} />
    </bufferGeometry>
    <rawShaderMaterial side={DoubleSide} uniforms={uniforms}
      vertexShader={vertexShader} fragmentShader={fragmentShader} />
  </mesh>
}

export default function Atlas() {
  const overlay = useRef<HTMLDivElement>(null)
  return <main>
    <Canvas frameloop="demand" dpr={[1, 1.6]} gl={{ antialias: true, alpha: true }}>
      <Town overlay={overlay} />
    </Canvas>
    <div id="overlay" ref={overlay} />
  </main>
}