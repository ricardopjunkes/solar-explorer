import { useEffect, useState } from 'react'
import { SRGBColorSpace, Texture } from 'three'
import { useThree } from '@react-three/fiber'

interface Entry {
  image: HTMLImageElement | null
  texture: Texture | null
  failed: boolean
  listeners: Set<(texture: Texture | null) => void>
}

const maps = new Map<string, Entry>()
const failureListeners = new Set<(count: number) => void>()

function reportFailures() {
  let count = 0
  for (const entry of maps.values()) if (entry.failed && entry.listeners.size) count++
  for (const listener of failureListeners) listener(count)
}

export function subscribeTextureFailures(listener: (count: number) => void) {
  failureListeners.add(listener)
  reportFailures()
  return () => { failureListeners.delete(listener) }
}

function load(url: string, entry: Entry) {
  entry.failed = false
  const image = new Image()
  entry.image = image
  image.onload = () => {
    const texture = new Texture(image)
    texture.colorSpace = SRGBColorSpace
    texture.anisotropy = 4
    texture.needsUpdate = true
    entry.texture = texture
    for (const listener of entry.listeners) listener(texture)
  }
  image.onerror = () => {
    entry.failed = true
    reportFailures()
  }
  image.src = url
}

export function retryFailedMaps() {
  for (const [url, entry] of maps) if (entry.failed && entry.listeners.size) load(url, entry)
  reportFailures()
}

function subscribe(url: string, listener: (texture: Texture | null) => void) {
  let entry = maps.get(url)
  if (!entry) {
    entry = { image: null, texture: null, failed: false, listeners: new Set() }
    maps.set(url, entry)
    load(url, entry)
  }
  const used = entry
  used.listeners.add(listener)
  listener(used.texture)
  return () => {
    used.listeners.delete(listener)
    // A remontagem imediata do StrictMode pode reutilizar a mesma carga.
    queueMicrotask(() => {
      if (used.listeners.size || maps.get(url) !== used) return
      if (used.image) {
        used.image.onload = null
        used.image.onerror = null
        if (!used.image.complete) used.image.removeAttribute('src')
      }
      used.texture?.dispose()
      used.texture = null
      maps.delete(url)
      if (used.failed) reportFailures()
    })
  }
}

export function useSurfaceMap(file: string, width: number) {
  const invalidate = useThree(state => state.invalidate)
  const url = `${import.meta.env.BASE_URL}textures/${width}/${file}`
  const [map, setMap] = useState<{ url: string; texture: Texture }>()
  const current = map?.url === url ? map.texture : null

  useEffect(() => subscribe(url, texture => setMap(texture ? { url, texture } : undefined)), [url])
  useEffect(() => { invalidate() }, [current, invalidate])

  return current
}
