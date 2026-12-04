import assert from 'node:assert/strict'
import test from 'node:test'
import { planets } from '../src/data/bodies.ts'
import { stepSimulationTime } from '../src/simulation/clock.ts'
import { simulationSpeeds } from '../src/simulation/controls.ts'
import { orbitalAnomaly, orbitPosition, radians, spinAngle } from '../src/simulation/layout.ts'

const turn = Math.PI * 2
const close = (actual, expected, tolerance = 1e-8) =>
  assert.ok(Math.abs(actual - expected) < tolerance, `${actual} ≠ ${expected}`)

function coordinates(planet, anomaly) {
  let result
  orbitPosition(planet, anomaly, { set: (...point) => { result = point } })
  return result
}

test('os oito planetas têm órbitas ordenadas com o Sol no foco', () => {
  assert.equal(planets.length, 8)
  assert.equal(new Set(planets.map(planet => planet.name)).size, 8)
  for (const [index, planet] of planets.entries()) {
    if (index) {
      assert.ok(planet.distance > planets[index - 1].distance)
      assert.ok(planet.orbitalPeriod > planets[index - 1].orbitalPeriod)
    }
    close(Math.hypot(...coordinates(planet, 0)), planet.distance * (1 - planet.eccentricity))
    close(Math.hypot(...coordinates(planet, Math.PI)), planet.distance * (1 + planet.eccentricity))
  }
})

test('posição animada pertence à elipse inclinada e repete a cada período', () => {
  for (const planet of planets) {
    const tilt = planet.orbitalTilt * radians
    const semiminor = planet.distance * Math.sqrt(1 - planet.eccentricity ** 2)
    for (const proportion of [0, .1, .25, .5, .8]) {
      const time = proportion * planet.orbitalPeriod
      const [x, y, z] = coordinates(planet, orbitalAnomaly(planet, time))
      const [nextX, nextY, nextZ] = coordinates(planet, orbitalAnomaly(planet, time + planet.orbitalPeriod))
      close(x, nextX)
      close(y, nextY)
      close(z, nextZ)
      close(y * Math.cos(tilt) + z * Math.sin(tilt), 0)
      const inPlane = z * Math.cos(tilt) - y * Math.sin(tilt)
      close((x / planet.distance + planet.eccentricity) ** 2 + (inPlane / semiminor) ** 2, 1)
    }
  }
})

test('preserva a fase inicial e a velocidade orbital varia ao longo da elipse', () => {
  for (const planet of planets) close(orbitalAnomaly(planet, 0), planet.angle)
  const mercury = planets[0]
  const perihelion = { ...mercury, angle: 0 }
  const aphelion = { ...mercury, angle: Math.PI }
  assert.ok(orbitalAnomaly(perihelion, 1) > orbitalAnomaly(aphelion, 1) - Math.PI)
})

test('rotação axial fecha uma volta e Vênus e Urano têm eixo retrógrado', () => {
  for (const planet of planets) {
    close(spinAngle(planet.spinPeriod / 4, planet.spinPeriod), turn / 4)
    close(spinAngle(planet.spinPeriod, planet.spinPeriod), 0)
  }
  assert.deepEqual(planets.filter(planet => planet.axialTilt > 90).map(planet => planet.name), ['Vênus', 'Urano'])
})

test('as cinco velocidades acumulam tempo sem reiniciar o relógio', () => {
  assert.deepEqual(simulationSpeeds, [.25, .5, 1, 2, 4])
  let time = 2.5
  let expected = time
  for (const speed of simulationSpeeds) {
    time = stepSimulationTime(time, .02, speed, true, false)
    expected += .02 * speed
    close(time, expected)
  }
})

test('pausa, retomada e frames atrasados preservam a continuidade', () => {
  const time = stepSimulationTime(3, .02, 1, true, false)
  assert.equal(stepSimulationTime(time, 2, 4, false, false), time)
  assert.equal(stepSimulationTime(time, 2, 4, true, true), time)
  assert.equal(stepSimulationTime(time, -.1, 4, true, false), time)
  close(stepSimulationTime(time, .02, 2, true, false), time + .04)
  close(stepSimulationTime(time, 2, 1, true, false), time + .05)
})
