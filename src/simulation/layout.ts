import type { Planet } from '../data/bodies'

export const radians = Math.PI / 180
const turn = Math.PI * 2

export function orbitPosition(planet: Planet, anomaly: number, target: { set(x: number, y: number, z: number): unknown }) {
  const x = planet.distance * (Math.cos(anomaly) - planet.eccentricity)
  const z = -planet.distance * Math.sqrt(1 - planet.eccentricity ** 2) * Math.sin(anomaly)
  const inclination = planet.orbitalTilt * radians
  target.set(x, -z * Math.sin(inclination), z * Math.cos(inclination))
}

export function orbitalAnomaly(planet: Planet, time: number) {
  const mean = (planet.angle - planet.eccentricity * Math.sin(planet.angle) + turn * time / planet.orbitalPeriod) % turn
  let anomaly = mean
  for (let step = 0; step < 3; step++) {
    anomaly -= (anomaly - planet.eccentricity * Math.sin(anomaly) - mean) / (1 - planet.eccentricity * Math.cos(anomaly))
  }
  return anomaly
}

export function spinAngle(time: number, period: number) {
  return turn * ((time / period) % 1)
}
