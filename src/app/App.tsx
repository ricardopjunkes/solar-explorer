import { Component, lazy, Suspense, useCallback, useState } from 'react'
import type { ReactNode } from 'react'
import { ObservatoryUI } from '../ui/ObservatoryUI'
import type { CameraRequest, SimulationSpeed } from '../simulation/controls'
import { useReducedMotion } from './useReducedMotion'
import { useGraphicsQuality } from './useGraphicsQuality'

const SolarScene = lazy(() => import('../scene/SolarScene').then(module => ({ default: module.SolarScene })))

class SceneBoundary extends Component<{ children: ReactNode; onFailure: () => void }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch() {
    this.props.onFailure()
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}

export function App() {
  const [request, setRequest] = useState<CameraRequest>({ planet: null, revision: 0 })
  const [speed, setSpeed] = useState<SimulationSpeed>(1)
  const [pauseOverride, setPauseOverride] = useState<boolean>()
  const [failed, setFailed] = useState(false)
  const graphics = useGraphicsQuality()
  const reducedMotion = useReducedMotion()
  const paused = pauseOverride ?? reducedMotion
  const failScene = useCallback(() => setFailed(true), [])
  const select = useCallback((planet: string | null) => {
    setRequest(previous => ({ planet, revision: previous.revision + 1 }))
  }, [])

  return (
    <main className="observatory">
      {!failed && (
        <SceneBoundary onFailure={failScene}>
          <Suspense fallback={<div className="scene-status" role="status">Preparando cena 3D…</div>}>
            <SolarScene request={request} onSelect={select} onFailure={failScene}
              paused={paused} speed={speed} reducedMotion={reducedMotion}
              tier={graphics.tier} automatic={graphics.mode === 'auto'} onReduce={graphics.reduce} />
          </Suspense>
        </SceneBoundary>
      )}
      <ObservatoryUI
        failed={failed}
        selected={request.planet}
        onSelect={select}
        onReset={() => select(null)}
        onRetry={() => setFailed(false)}
        paused={paused}
        onTogglePause={() => setPauseOverride(!paused)}
        speed={speed}
        onSpeed={setSpeed}
        graphicsMode={graphics.mode}
        graphicsTier={graphics.tier}
        onGraphicsMode={graphics.setMode}
      />
    </main>
  )
}
