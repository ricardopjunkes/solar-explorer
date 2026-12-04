import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import type { RefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Billboard } from '@react-three/drei'
import { AdditiveBlending, BackSide, DoubleSide, SphereGeometry, Vector3 } from 'three'
import type { Group, Mesh } from 'three'
import { planets, sun } from '../data/bodies'
import type { Planet } from '../data/bodies'
import { orbitalAnomaly, orbitPosition, radians, spinAngle } from '../simulation/layout'
import { useSurfaceMap } from './useSurfaceMap'
import { visualRadius } from './planetTargets'
import type { PlanetTargets } from './planetTargets'
import type { SimulationSpeed } from '../simulation/controls'
import { stepSimulationTime } from '../simulation/clock'
import type { GraphicsProfile } from './graphicsProfiles'

const ringRotation = -Math.PI / 2
const limbVertex = `
varying vec3 normalView;
varying vec3 viewPosition;
varying vec3 lightView;
void main() {
  vec4 center = modelViewMatrix * vec4(0., 0., 0., 1.);
  vec4 point = modelViewMatrix * vec4(position, 1.);
  normalView = normalize(normalMatrix * normal);
  viewPosition = -point.xyz;
  lightView = (viewMatrix * vec4(0., 0., 0., 1.)).xyz - center.xyz;
  gl_Position = projectionMatrix * point;
}
`
const limbFragment = `
varying vec3 normalView;
varying vec3 viewPosition;
varying vec3 lightView;
void main() {
  vec3 n = normalize(normalView);
  float rim = pow(1. - abs(dot(n, normalize(viewPosition))), 3.);
  float day = smoothstep(-.20, .65, dot(n, normalize(lightView)));
  gl_FragColor = vec4(.22, .53, 1., rim * (.04 + .32 * day));
}
`
const haloVertex = `
varying vec2 texcoord;
void main() {
  texcoord = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
}
`
const haloFragment = `
varying vec2 texcoord;
void main() {
  float r = length(texcoord - .5) * 2.;
  float nearGlow = exp(-10. * max(r - .34, 0.));
  float outerGlow = exp(-4.4 * r);
  float fade = 1. - smoothstep(.60, 1., r);
  gl_FragColor = vec4(1., .32 + .22 * nearGlow, .085, (.28 * nearGlow + .14 * outerGlow) * fade);
}
`

function SaturnRings({ width, segments }: { width: number; segments: number }) {
  const texture = useSurfaceMap('saturn_ring_alpha.png', width)
  return (
    <mesh rotation-x={ringRotation} name="anéis de Saturno">
      <ringGeometry args={[1.24, 2.31, segments]} onUpdate={geometry => {
        const position = geometry.attributes.position
        const uv = geometry.attributes.uv
        if (!position || !uv) return
        for (let index = 0; index < position.count; index++) {
          const radius = Math.hypot(position.getX(index), position.getY(index))
          uv.setXY(index, (radius - 1.24) / (2.31 - 1.24), .5)
        }
        uv.needsUpdate = true
      }} />
      <meshStandardMaterial key={texture?.uuid ?? 'fallback'} map={texture} color={texture ? '#e3d5be' : '#ad987f'}
        opacity={texture ? .93 : .35} roughness={1} side={DoubleSide}
        transparent depthWrite={false} />
    </mesh>
  )
}

function OrbitLines({ samples }: { samples: number }) {
  const positions = useMemo(() => {
    const vertices = new Float32Array(planets.length * samples * 6)
    const point = new Vector3()
    let offset = 0
    for (const planet of planets) {
      for (let index = 0; index < samples; index++) {
        orbitPosition(planet, index / samples * Math.PI * 2, point)
        point.toArray(vertices, offset)
        orbitPosition(planet, (index + 1) / samples * Math.PI * 2, point)
        point.toArray(vertices, offset + 3)
        offset += 6
      }
    }
    return vertices
  }, [samples])

  return (
    <lineSegments key={samples} name="órbitas dos planetas">
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <lineBasicMaterial color="#556e91" transparent opacity={.30} depthWrite={false} />
    </lineSegments>
  )
}

function PlanetMesh({ planet, sphere, profile, time, targets, selected, hovered }: {
  planet: Planet
  sphere: SphereGeometry
  profile: GraphicsProfile
  time: RefObject<number>
  targets: PlanetTargets
  selected: boolean
  hovered: boolean
}) {
  const path = useRef<Group>(null)
  const surface = useRef<Mesh>(null)
  const map = useSurfaceMap(planet.texture, profile.texture)
  const initial = useMemo(() => {
    const point = new Vector3()
    orbitPosition(planet, orbitalAnomaly(planet, 0), point)
    return point
  }, [planet])

  useLayoutEffect(() => {
    const object = path.current
    if (!object) return
    targets.set(planet.name, { planet, object })
    return () => { targets.delete(planet.name) }
  }, [planet, targets])

  useFrame(() => {
    if (path.current) orbitPosition(planet, orbitalAnomaly(planet, time.current), path.current.position)
    if (surface.current) surface.current.rotation.y = spinAngle(time.current, planet.spinPeriod)
  }, -2)

  return (
      <group ref={path} position={initial} name={planet.name}>
        {(selected || hovered) && (
          <Billboard name="indicador do planeta">
            <mesh renderOrder={2}>
              <ringGeometry args={[visualRadius(planet) * 1.10, visualRadius(planet) * 1.113, 64]} />
              <meshBasicMaterial color="#ffcb78" transparent opacity={selected ? .48 : .35}
                depthWrite={false} toneMapped={false} />
            </mesh>
          </Billboard>
        )}
        <group rotation-x={planet.orbitalTilt * radians}>
          <group rotation-z={planet.axialTilt * radians} scale={planet.radius}>
            <mesh ref={surface} geometry={sphere}>
              <meshStandardMaterial key={map?.uuid ?? 'fallback'} map={map}
                color={map ? '#fffaf4' : planet.color} roughness={planet.roughness} />
            </mesh>
            {planet.name === 'Saturno' && <SaturnRings width={profile.texture} segments={profile.ringSegments} />}
            {planet.name === 'Terra' && (
              <mesh geometry={sphere} scale={1.035} name="atmosfera terrestre">
                <shaderMaterial vertexShader={limbVertex} fragmentShader={limbFragment}
                  side={BackSide} transparent depthWrite={false} blending={AdditiveBlending} />
              </mesh>
            )}
          </group>
        </group>
      </group>
  )
}

export function SolarSystem({ targets, selected, hovered, paused, speed, profile }: {
  targets: PlanetTargets
  selected: string | null
  hovered: string | null
  paused: boolean
  speed: SimulationSpeed
  profile: GraphicsProfile
}) {
  const invalidate = useThree(state => state.invalidate)
  const sunMap = useSurfaceMap(sun.texture, profile.texture)
  const solarSurface = useRef<Mesh>(null)
  const time = useRef(0)
  const running = useRef(false)
  const resumed = useRef(false)
  const sharedSphere = useMemo(() => new SphereGeometry(1, profile.segments, Math.round(profile.segments * .7)), [profile])

  useEffect(() => {
    return () => sharedSphere.dispose()
  }, [sharedSphere])

  useEffect(() => {
    const update = () => {
      running.current = !document.hidden && !paused
      resumed.current = true
      invalidate()
    }
    document.addEventListener('visibilitychange', update)
    update()
    return () => {
      document.removeEventListener('visibilitychange', update)
    }
  }, [invalidate, paused])

  useFrame((_, delta) => {
    time.current = stepSimulationTime(time.current, delta, speed, running.current, resumed.current)
    if (!running.current) return
    resumed.current = false
    if (solarSurface.current) solarSurface.current.rotation.y = spinAngle(time.current, sun.spinPeriod)
    invalidate()
  }, -3)

  return (
    <>
      <ambientLight intensity={.20} color="#a9bbdd" />
      <pointLight intensity={24} decay={.80} color="#fff0db" />
      <OrbitLines samples={profile.orbitSamples} />
      <Billboard>
        <mesh>
          <planeGeometry args={[14, 14]} />
          <shaderMaterial vertexShader={haloVertex} fragmentShader={haloFragment}
            transparent depthWrite={false} blending={AdditiveBlending} />
        </mesh>
      </Billboard>
      <group name="Sol">
        <mesh ref={solarSurface} geometry={sharedSphere} scale={sun.radius}>
          <meshBasicMaterial key={sunMap?.uuid ?? 'fallback'} map={sunMap}
            color={sunMap ? '#ffffff' : sun.color} toneMapped={false} />
        </mesh>
      </group>
      {planets.map(planet => <PlanetMesh key={planet.name} planet={planet} sphere={sharedSphere} profile={profile} time={time} targets={targets} selected={selected === planet.name} hovered={hovered === planet.name} />)}
    </>
  )
}
