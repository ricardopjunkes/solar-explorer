import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { planets } from '../data/bodies'
import { factSources, formatMass, formatNumber, planetFacts, temperatureReference } from '../data/planetFacts'

type Facts = (typeof planetFacts)[string]

const measurements = [
  { key: 'diameter', label: 'Diâmetro equatorial', unit: 'km', digits: 0 },
  { key: 'mass', label: 'Massa', unit: 'kg' },
  { key: 'gravity', label: 'Gravidade equatorial', unit: 'm/s²' },
  { key: 'temperature', label: 'Temperatura média', unit: '°C', digits: 0 },
  { key: 'distance', label: 'Distância média do Sol', unit: 'milhões de km', digits: 1 },
  { key: 'rotation', label: 'Rotação sideral', unit: 'dias terrestres' },
  { key: 'orbit', label: 'Órbita sideral', unit: 'anos terrestres' },
] as const

type Measure = typeof measurements[number]

function MeasureValue({ facts, measure }: { facts: Facts; measure: Measure }) {
  if (measure.key === 'mass') {
    const { mantissa, exponent } = formatMass(facts.mass)
    return <>{mantissa} × 10<sup>{exponent}</sup> kg</>
  }
  const value = facts[measure.key]
  const formatted = formatNumber(measure.key === 'rotation' ? Math.abs(value) : value, 'digits' in measure ? measure.digits : 2)
  const unit = formatted === '1' && measure.key === 'orbit' ? 'ano terrestre'
    : formatted === '1' && measure.key === 'rotation' ? 'dia terrestre' : measure.unit
  return <>{formatted} {unit}</>
}

function Sources({ facts }: { facts?: Facts }) {
  return (
    <nav className="science-sources" aria-label="Fontes científicas">
      {facts && <a href={`https://science.nasa.gov/${facts.slug}/facts/`} target="_blank" rel="noreferrer">NASA Science · Planeta</a>}
      <a href={factSources.parameters} target="_blank" rel="noreferrer">JPL · Parâmetros físicos</a>
      <a href={factSources.distance} target="_blank" rel="noreferrer">NASA · Distâncias</a>
      <a href={factSources.temperatures} target="_blank" rel="noreferrer">NASA · Temperaturas</a>
    </nav>
  )
}

function FactSheet({ name }: { name: string }) {
  const facts = planetFacts[name]
  if (!facts) return null
  return (
    <>
      <p className="science-description">{facts.description}</p>
      <dl className="science-measures">
        {measurements.map(measure => (
          <div key={measure.key}>
            <dt>{measure.label}</dt>
            <dd>
              <MeasureValue facts={facts} measure={measure} />
              {measure.key === 'temperature' && <small>{temperatureReference(facts)}</small>}
              {measure.key === 'rotation' && facts.rotation < 0 && <small>Sentido retrógrado</small>}
            </dd>
          </div>
        ))}
      </dl>
      <h3>Curiosidade</h3>
      <p className="science-description">{facts.fact}</p>
      <Sources facts={facts} />
    </>
  )
}

function Comparison({ initial }: { initial: string | null }) {
  const [first, setFirst] = useState(initial ?? 'Terra')
  const [second, setSecond] = useState(initial === 'Júpiter' ? 'Terra' : 'Júpiter')
  const left = planetFacts[first]
  const right = planetFacts[second]
  if (!left || !right) return null
  const diameterMax = Math.max(left.diameter, right.diameter)
  return (
    <>
      <div className="comparison-selects">
        <label>Primeiro planeta
          <select value={first} onChange={event => setFirst(event.currentTarget.value)}>
            {planets.map(planet => <option key={planet.name} disabled={planet.name === second}>{planet.name}</option>)}
          </select>
        </label>
        <label>Segundo planeta
          <select value={second} onChange={event => setSecond(event.currentTarget.value)}>
            {planets.map(planet => <option key={planet.name} disabled={planet.name === first}>{planet.name}</option>)}
          </select>
        </label>
      </div>
      <figure className="comparison-figure">
        <div className="comparison-discs" aria-hidden="true">
          {[{ name: first, facts: left }, { name: second, facts: right }].map(({ name, facts }, index) => (
            <div key={name} className={index === 0 ? 'disc-first' : 'disc-second'}>
              <span style={{ width: `${facts.diameter / diameterMax * 100}%` }} />
            </div>
          ))}
        </div>
        <figcaption>Diâmetros em escala linear. O maior disco define a escala do par.</figcaption>
      </figure>
      <table className="comparison-table">
        <thead><tr><th scope="col">Medida</th><th scope="col">{first}</th><th scope="col">{second}</th></tr></thead>
        <tbody>
          {measurements.map(measure => {
            if (measure.key === 'rotation' || measure.key === 'distance') return null
            return (
              <tr key={measure.key}>
                <th scope="row">{measure.label}</th>
                {[left, right].map((facts, index) => (
                  <td key={index}>
                    <MeasureValue facts={facts} measure={measure} />
                    {measure.key === 'temperature' && <small>{temperatureReference(facts)}</small>}
                    {measure.key !== 'temperature' && (
                      <div className="comparison-bar" aria-hidden="true">
                        <span className={index === 0 ? 'bar-first' : 'bar-second'} style={{
                          width: `${100 * facts[measure.key] / Math.max(left[measure.key], right[measure.key])}%`,
                        }} />
                      </div>
                    )}
                  </td>
                ))}
              </tr>
            )
          })}
        </tbody>
      </table>
      <p className="scale-caption">As barras começam em zero e usam o maior valor do par em cada linha.</p>
      <Sources />
    </>
  )
}

export default function EducationPanel({ mode, selected, close }: {
  mode: 'facts' | 'compare'
  selected: string | null
  close: () => void
}) {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => { heading.current?.focus() }, [mode])

  function escape(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      event.stopPropagation()
      close()
    }
  }

  return (
    <aside className="science-panel glass" aria-labelledby="science-title" onKeyDown={escape} tabIndex={0}>
      <div className="science-heading">
        <h2 id="science-title" tabIndex={-1} ref={heading}>{mode === 'compare' ? 'Comparar planetas' : selected}</h2>
        <button type="button" aria-label="Fechar painel" onClick={close}>×</button>
      </div>
      {mode === 'compare' ? <Comparison initial={selected} /> : selected && <FactSheet name={selected} />}
    </aside>
  )
}
