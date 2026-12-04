import { OrbitControls, PerspectiveCamera } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef } from 'react'
import type { ComponentRef } from 'react'
import gsap from 'gsap'
import { Spherical, Vector3 } from 'three'
import { sun } from '../data/bodies'
import type { CameraRequest } from '../simulation/controls'
import { visualRadius } from '../scene/planetTargets'
import type { PlanetTarget, PlanetTargets } from '../scene/planetTargets'

type Controls = ComponentRef<typeof OrbitControls>

interface Flight {
  progress: { value: number }
  origin: Vector3
  fromTarget: Vector3
  waypoint: Vector3
  destination: Vector3
}

export function ViewControls({ request, targets, reducedMotion }: {
  request: CameraRequest
  targets: PlanetTargets
  reducedMotion: boolean
}) {
  const aspect = useThree(({ size }) => size.width / Math.max(size.height, 1))
  const canvas = useThree(({ gl }) => gl.domElement)
  const invalidate = useThree(state => state.invalidate)
  const halfFov = Math.atan(Math.tan(22 * Math.PI / 180) * Math.min(aspect, 1))
  const distance = Math.min(385, 36 / Math.sin(halfFov))
  const landscape = aspect >= 1
  const overview = useMemo(() => {
    // The lower angle in landscape keeps the near side of the orbits above the control dock.
    const direction = landscape ? new Vector3(.22, .45, .866) : new Vector3(.22, .76, .61)
    return direction.normalize().multiplyScalar(distance * (landscape ? 1.14 : 1))
  }, [distance, landscape])
  const controls = useRef<Controls>(null)
  const flight = useRef<Flight | null>(null)
  const tween = useRef<gsap.core.Tween | null>(null)
  const focused = useRef<PlanetTarget | undefined>(undefined)
  const previousCenter = useMemo(() => new Vector3(), [])
  const move = useMemo(() => new Vector3(), [])
  const offset = useMemo(() => new Vector3(), [])
  const origin = useMemo(() => new Vector3(), [])
  const first = useRef(true)

  function cancelFlight() {
    tween.current?.kill()
    tween.current = null
    flight.current = null
  }

  useLayoutEffect(() => {
    const cancel = () => {
      cancelFlight()
      invalidate()
    }
    const spherical = new Spherical()
    const keyboardOffset = new Vector3()
    function keyboard(event: KeyboardEvent) {
      const controller = controls.current
      if (!controller || event.altKey || event.ctrlKey || event.metaKey) return
      keyboardOffset.subVectors(controller.object.position, controller.target)
      spherical.setFromVector3(keyboardOffset)
      switch (event.key) {
        case 'ArrowLeft': spherical.theta -= .14; break
        case 'ArrowRight': spherical.theta += .14; break
        case 'ArrowUp': spherical.phi -= .14; break
        case 'ArrowDown': spherical.phi += .14; break
        case '+': case '=': spherical.radius *= .87; break
        case '-': spherical.radius /= .87; break
        default: return
      }
      event.preventDefault()
      cancel()
      spherical.makeSafe()
      spherical.radius = Math.max(controller.minDistance, Math.min(controller.maxDistance, spherical.radius))
      controller.object.position.copy(controller.target).add(keyboardOffset.setFromSpherical(spherical))
      controller.update()
      invalidate()
    }
    canvas.addEventListener('pointerdown', cancel, true)
    canvas.addEventListener('wheel', cancel, { capture: true, passive: true })
    canvas.addEventListener('keydown', keyboard)
    return () => {
      canvas.removeEventListener('pointerdown', cancel, true)
      canvas.removeEventListener('wheel', cancel, true)
      canvas.removeEventListener('keydown', keyboard)
      cancelFlight()
    }
  }, [canvas, invalidate])

  useLayoutEffect(() => {
    const controller = controls.current
    if (!controller) return
    cancelFlight()
    const planet = request.planet ? targets.get(request.planet) : undefined
    focused.current = planet
    const center = planet?.object.position ?? origin
    previousCenter.copy(center)
    controller.enablePan = !planet
    const destination = overview.clone()

    if (planet) {
      const radius = visualRadius(planet.planet)
      const framing = Math.max(radius * 4.95, radius * 1.46 / Math.sin(halfFov))
      destination.set(-center.x, Math.hypot(center.x, center.z) * 1.25, -center.z)
        .normalize().multiplyScalar(framing)
    }
    const camera = controller.object
    if (first.current || reducedMotion) {
      controller.minDistance = planet ? visualRadius(planet.planet) * 1.23 : 8
      camera.position.copy(destination).add(center)
      controller.target.copy(center)
      controller.update()
      first.current = false
      invalidate()
      return
    }

    const start = camera.position.clone()
    const end = destination.clone().add(center)
    const waypoint = start.clone().lerp(end, .5)
    waypoint.y = Math.max(waypoint.y, Math.min(start.y, end.y) + start.distanceTo(end) * .26 + 2)
    controller.minDistance = .1
    const progress = { value: 0 }
    flight.current = { progress, origin: start, fromTarget: controller.target.clone(), waypoint, destination }
    tween.current = gsap.to(progress, { value: 1, duration: planet ? 1.25 : 1, ease: 'power2.inOut', onUpdate: invalidate })
    invalidate()
    return cancelFlight
  }, [request, targets, overview, halfFov, reducedMotion, invalidate, origin, previousCenter])

  useFrame(() => {
    const controller = controls.current
    if (!controller) return
    const camera = controller.object
    const planet = focused.current
    const center = planet?.object.position ?? origin
    const active = flight.current

    if (active) {
      const t = active.progress.value
      const inverse = 1 - t
      camera.position.copy(active.origin).multiplyScalar(inverse * inverse)
        .addScaledVector(active.waypoint, 2 * inverse * t)
        .addScaledVector(move.copy(active.destination).add(center), t * t)
      controller.target.copy(active.fromTarget).lerp(center, t)
      if (t >= 1) cancelFlight()
    } else {
      move.subVectors(center, previousCenter)
      camera.position.add(move)
      controller.target.add(move)
    }
    previousCenter.copy(center)

    function clearSurface(point: Vector3, radius: number) {
      offset.subVectors(camera.position, point)
      const clearance = radius * 1.23 + .05
      if (offset.lengthSq() >= clearance * clearance) return
      if (!offset.lengthSq()) offset.set(0, 1, 0)
      camera.position.copy(point).add(offset.setLength(clearance))
    }
    clearSurface(origin, sun.radius)
    for (const body of targets.values()) clearSurface(body.object.position, visualRadius(body.planet))

    if (!flight.current) {
      controller.minDistance = planet
        ? Math.min(visualRadius(planet.planet) * 1.23, camera.position.distanceTo(controller.target))
        : Math.min(8, camera.position.distanceTo(controller.target))
    }
    controller.update()
  })

  return (
    <>
      <PerspectiveCamera makeDefault fov={44} near={.04} far={720} position={overview} />
      <OrbitControls ref={controls} makeDefault domElement={canvas} enableDamping={false}
        maxDistance={Math.max(200, distance * 1.05)} />
    </>
  )
}
