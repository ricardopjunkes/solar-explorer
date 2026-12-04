import { useCallback, useSyncExternalStore, useState } from 'react'
import type { GraphicsMode, GraphicsTier } from '../scene/graphicsProfiles'

const mobileViewport = window.matchMedia('(max-width: 767px)')

function subscribe(notify: () => void) {
  mobileViewport.addEventListener('change', notify)
  return () => mobileViewport.removeEventListener('change', notify)
}

export function useGraphicsQuality() {
  const compact = useSyncExternalStore(subscribe, () => mobileViewport.matches)
  const [mode, setMode] = useState<GraphicsMode>('auto')
  const [throttled, setThrottled] = useState(false)
  const tier: GraphicsTier = mode === 'auto' ? (compact || throttled ? 'low' : 'medium') : mode
  const reduce = useCallback(() => setThrottled(true), [])
  return { mode, tier, reduce, setMode }
}
