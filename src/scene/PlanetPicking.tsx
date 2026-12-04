import { useEffect } from 'react'
import { Raycaster, Sphere, Vector2, Vector3 } from 'three'
import { useThree } from '@react-three/fiber'
import { sun } from '../data/bodies'
import { visualRadius } from './planetTargets'
import type { PlanetTargets } from './planetTargets'

export function PlanetPicking({ targets, onSelect, onHover }: {
  targets: PlanetTargets
  onSelect: (name: string) => void
  onHover: (name: string | null) => void
}) {
  const get = useThree(state => state.get)
  const canvas = useThree(state => state.gl.domElement)

  useEffect(() => {
    const ray = new Raycaster()
    const pointer = new Vector2()
    const volume = new Sphere()
    const intersection = new Vector3()
    const screen = new Vector3()
    const pressed = new Set<number>()
    let start: { id: number; x: number; y: number } | null = null

    function pick(event: PointerEvent) {
      const bounds = canvas.getBoundingClientRect()
      const x = event.clientX - bounds.left
      const y = event.clientY - bounds.top
      pointer.set(x / bounds.width * 2 - 1, 1 - y / bounds.height * 2)
      const camera = get().camera
      ray.setFromCamera(pointer, camera)
      volume.center.set(0, 0, 0)
      volume.radius = sun.radius
      const sunHit = ray.ray.intersectSphere(volume, intersection)
      const sunDepth = sunHit ? sunHit.distanceTo(ray.ray.origin) : Infinity
      let depth = sunDepth
      let hit: string | null = null
      let proximity = event.pointerType === 'touch' ? 23 : 12
      let nearby: string | null = null

      for (const { planet, object } of targets.values()) {
        volume.center.copy(object.position)
        volume.radius = visualRadius(planet)
        const point = ray.ray.intersectSphere(volume, intersection)
        if (point) {
          const distance = point.distanceTo(ray.ray.origin)
          if (distance < depth) {
            hit = planet.name
            depth = distance
          }
        }
        if (sunHit) continue
        screen.copy(object.position).project(camera)
        if (Math.abs(screen.z) > 1) continue
        const pixels = Math.hypot((screen.x - pointer.x) * bounds.width / 2, (screen.y - pointer.y) * bounds.height / 2)
        if (pixels < proximity) {
          proximity = pixels
          nearby = planet.name
        }
      }
      return hit ?? nearby
    }

    function down(event: PointerEvent) {
      pressed.add(event.pointerId)
      start = pressed.size === 1 && event.button === 0
        ? { id: event.pointerId, x: event.clientX, y: event.clientY }
        : null
      onHover(null)
    }

    function move(event: PointerEvent) {
      if (start && Math.hypot(event.clientX - start.x, event.clientY - start.y) > 6) start = null
      if (!pressed.size && event.pointerType === 'mouse') {
        const hit = pick(event)
        canvas.style.cursor = hit ? 'pointer' : ''
        onHover(hit)
      }
    }

    function end(event: PointerEvent) {
      const click = start?.id === event.pointerId && event.type === 'pointerup'
        && Math.hypot(event.clientX - start.x, event.clientY - start.y) <= 6
      pressed.delete(event.pointerId)
      if (start?.id === event.pointerId) start = null
      if (click) {
        const hit = pick(event)
        if (hit) onSelect(hit)
      }
    }

    function leave() {
      canvas.style.cursor = ''
      onHover(null)
    }

    canvas.addEventListener('pointerdown', down)
    canvas.addEventListener('pointermove', move)
    canvas.addEventListener('pointerleave', leave)
    window.addEventListener('pointerup', end)
    window.addEventListener('pointercancel', end)
    return () => {
      canvas.removeEventListener('pointerdown', down)
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerleave', leave)
      window.removeEventListener('pointerup', end)
      window.removeEventListener('pointercancel', end)
      canvas.style.cursor = ''
    }
  }, [canvas, get, targets, onSelect, onHover])

  return null
}
