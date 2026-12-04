import { useFrame } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import type { GraphicsTier } from './graphicsProfiles'

export function FrameMonitor({ active, tier, reduce }: {
  active: boolean
  tier: GraphicsTier
  reduce: () => void
}) {
  const sample = useRef({ start: 0, frames: 0, slowWindows: 0 })
  useEffect(() => {
    const reset = () => { sample.current = { start: performance.now() + 1500, frames: 0, slowWindows: 0 } }
    reset()
    document.addEventListener('visibilitychange', reset)
    return () => document.removeEventListener('visibilitychange', reset)
  }, [active, tier])

  useFrame(() => {
    if (!active || tier === 'low' || document.hidden) return
    const now = performance.now()
    const current = sample.current
    if (now < current.start) return
    current.frames++
    const seconds = (now - current.start) / 1000
    if (seconds < 2) return
    current.slowWindows = current.frames / seconds < 45 ? current.slowWindows + 1 : 0
    current.start = now
    current.frames = 0
    if (current.slowWindows >= 2) {
      current.slowWindows = 0
      reduce()
    }
  })

  return null
}
