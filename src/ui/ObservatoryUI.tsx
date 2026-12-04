import { lazy, Suspense, useRef, useState } from 'react'
import { planets } from '../data/bodies'
import { simulationSpeeds } from '../simulation/controls'
import type { SimulationSpeed } from '../simulation/controls'
import { graphicsProfiles } from '../scene/graphicsProfiles'
import type { GraphicsMode, GraphicsTier } from '../scene/graphicsProfiles'

const EducationPanel = lazy(() => import('./EducationPanel'))

interface Props {
  failed: boolean
  selected: string | null
  paused: boolean
  speed: SimulationSpeed
  onSelect: (planet: string) => void
  onTogglePause: () => void
  onSpeed: (speed: SimulationSpeed) => void
  onReset: () => void
  onRetry: () => void
  graphicsMode: GraphicsMode
  graphicsTier: GraphicsTier
  onGraphicsMode: (mode: GraphicsMode) => void
}

export function ObservatoryUI({ failed, selected, paused, speed, onSelect, onTogglePause, onSpeed, onReset, onRetry,
  graphicsMode, graphicsTier, onGraphicsMode }: Props) {
  const [panel, setPanel] = useState<'facts' | 'compare' | null>(null)
  const opener = useRef<HTMLElement | null>(null)
  const openPanel = (mode: 'facts' | 'compare', trigger: HTMLElement) => {
    opener.current = trigger
    setPanel(mode)
  }
  const closePanel = () => {
    setPanel(null)
    requestAnimationFrame(() => opener.current?.focus())
  }

  return (
    <>
      <header className="masthead">
        <div className="brand"><span aria-hidden="true" className="brand-orbit" />Solar Explorer</div>
        {!failed && <div className="view-settings">
          <select aria-label="Qualidade gráfica" value={graphicsMode} onChange={event => {
            const value = event.currentTarget.value
            if (value === 'auto' || value === 'low' || value === 'medium' || value === 'high') onGraphicsMode(value)
          }}>
            <option value="auto">Automático · {graphicsProfiles[graphicsTier].label}</option>
            {Object.entries(graphicsProfiles).map(([value, profile]) => <option key={value} value={value}>{profile.label}</option>)}
          </select>
          <button type="button" onClick={() => { setPanel(null); onReset() }}>Visão geral</button>
        </div>}
      </header>
      {failed && (
        <section className="fallback glass" aria-labelledby="fallback-title">
          <h2 id="fallback-title">Visualização 3D indisponível</h2>
          <p role="status">O navegador não conseguiu iniciar ou manter o WebGL.</p>
          <button type="button" onClick={() => { setPanel(null); onRetry() }}>Tentar novamente</button>
        </section>
      )}
      <section className={`intro${selected && !failed ? ' intro-focused' : ''}${panel ? ' intro-covered' : ''}`} aria-labelledby="page-title">
        <h1 id="page-title">{selected && !failed ? selected : <>Sistema<br />Solar</>}</h1>
        {!failed && (
          <p><span className="desktop-help">Arraste para orbitar · Role para aproximar</span>
            <span className="touch-help">Arraste para orbitar · Use a pinça para aproximar</span></p>
        )}
      </section>
      <footer className={`instrument glass${panel ? ' dock-covered' : ''}`}>
          <div className="time-controls" role="group" aria-label="Exploração do sistema solar">
            {!failed && <>
            <button type="button" aria-label={paused ? 'Retomar simulação' : 'Pausar simulação'} onClick={onTogglePause}>
              <span className={paused ? 'play-icon' : 'pause-icon'} aria-hidden="true" />
            </button>
            <select aria-label="Velocidade da simulação" value={speed}
              onChange={event => {
                const multiplier = simulationSpeeds.find(value => String(value) === event.currentTarget.value)
                if (multiplier) onSpeed(multiplier)
              }}>
              {simulationSpeeds.map(value => <option key={value} value={value}>{String(value).replace('.', ',')}×</option>)}
            </select>
            </>}
            <button type="button" aria-expanded={panel === 'compare'} onClick={event => openPanel('compare', event.currentTarget)}>Comparar</button>
            {selected && <button type="button" aria-expanded={panel === 'facts'} onClick={event => openPanel('facts', event.currentTarget)}>Ficha do planeta</button>}
          </div>
        <ol aria-label="Planetas em ordem de distância do Sol" className="planet-strip">
          {planets.map(planet => (
            <li key={planet.name}>
                <button type="button" aria-pressed={selected === planet.name} onClick={event => {
                  onSelect(planet.name)
                  if (failed) openPanel('facts', event.currentTarget)
                }}>
                  <span aria-hidden="true" style={{ backgroundColor: planet.color }} />{planet.name}
                </button>
            </li>
          ))}
        </ol>
        <p>
          Tamanhos, distâncias e velocidades foram ajustados para visualização e podem diferir da escala real.
          {' · '}
          <a className="pointer-events-auto underline underline-offset-2 focus-visible:outline-amber"
            href={`${import.meta.env.BASE_URL}creditos-texturas.txt`} target="_blank" rel="noreferrer">Créditos das texturas</a>
        </p>
      </footer>
      {panel && (
        <Suspense fallback={<div className="science-panel glass" role="status">Carregando catálogo…</div>}>
          <EducationPanel mode={panel} selected={selected} close={closePanel} />
        </Suspense>
      )}
    </>
  )
}
