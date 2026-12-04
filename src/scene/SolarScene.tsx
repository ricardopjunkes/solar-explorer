import { Canvas } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import { ViewControls } from '../camera/ViewControls'
import { SolarSystem } from './SolarSystem'
import { PlanetPicking } from './PlanetPicking'
import { FrameMonitor } from './FrameMonitor'
import { graphicsProfiles } from './graphicsProfiles'
import type { GraphicsTier } from './graphicsProfiles'
import { retryFailedMaps, subscribeTextureFailures } from './useSurfaceMap'
import type { PlanetTargets } from './planetTargets'
import type { CameraRequest, SimulationSpeed } from '../simulation/controls'

function makeStars(count: number) {
  const positions = new Float32Array(count * 3)
  let seed = 47
  const random = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
  for (let index = 0; index < positions.length; index += 3) {
    const y = 2 * random() - 1
    const angle = random() * 2 * Math.PI
    const radius = 140 + random() * 85
    const planar = Math.sqrt(1 - y * y) * radius
    positions[index] = Math.cos(angle) * planar + 15
    positions[index + 1] = y * radius
    positions[index + 2] = Math.sin(angle) * planar
  }
  return positions
}

const starBuffers = { low: makeStars(600), medium: makeStars(1200), high: makeStars(2000) }
export function SolarScene({ request, paused, speed, reducedMotion, tier, automatic, onReduce, onSelect, onFailure }: {
  request: CameraRequest
  paused: boolean
  speed: SimulationSpeed
  reducedMotion: boolean
  tier: GraphicsTier
  automatic: boolean
  onReduce: () => void
  onSelect: (planet: string) => void
  onFailure: () => void
}) {
  const targets = useMemo<PlanetTargets>(() => new Map(), [])
  const [hovered, setHovered] = useState<string | null>(null)
  const [ready, setReady] = useState(false)
  const [textureFailures, setTextureFailures] = useState(0)
  const profile = graphicsProfiles[tier]
  const container = useRef<HTMLDivElement>(null)
  useEffect(() => subscribeTextureFailures(setTextureFailures), [])

  useEffect(() => {
    const element = container.current
    element?.addEventListener('webglcontextlost', onFailure, true)
    return () => element?.removeEventListener('webglcontextlost', onFailure, true)
  }, [onFailure])

  return (
    <>
      <div className="scene" data-tier={tier} ref={container}>
        <Canvas
          dpr={[1, profile.dpr]}
          frameloop="demand"
          fallback={<div className="scene-status">Visualização 3D indisponível.</div>}
          onCreated={({ gl }) => {
            const canvas = gl.domElement
            canvas.tabIndex = 0
            canvas.setAttribute('role', 'region')
            canvas.setAttribute('aria-label', 'Cena 3D. Use as setas para orbitar e as teclas mais e menos para controlar o zoom.')
            setReady(true)
          }}
        >
          <color attach="background" args={['#070a12']} />
          <PlanetPicking targets={targets} onSelect={onSelect} onHover={setHovered} />
          <points key={tier}>
            <bufferGeometry>
              <bufferAttribute attach="attributes-position" args={[starBuffers[tier], 3]} />
            </bufferGeometry>
            <pointsMaterial color="#c1cbe7" size={.48} sizeAttenuation opacity={.70} transparent depthWrite={false} />
          </points>
          <FrameMonitor active={automatic && !paused} tier={tier} reduce={onReduce} />
          <SolarSystem profile={profile} targets={targets} selected={request.planet} hovered={hovered} paused={paused} speed={speed} />
          <ViewControls request={request} targets={targets} reducedMotion={reducedMotion} />
        </Canvas>
        {!ready && <div className="scene-status" role="status">Preparando cena 3D…</div>}
      </div>
      {textureFailures > 0 && (
        <div className="texture-status glass">
          <span role="status">{textureFailures === 1 ? 'Uma textura indisponível' : `${textureFailures} texturas indisponíveis`}</span>
          <button type="button" onClick={retryFailedMaps}>Recarregar</button>
        </div>
      )}
    </>
  )
}
