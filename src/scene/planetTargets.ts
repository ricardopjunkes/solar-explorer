import type { Group } from 'three'
import type { Planet } from '../data/bodies'

export interface PlanetTarget {
  planet: Planet
  object: Group
}

export type PlanetTargets = Map<string, PlanetTarget>

export function visualRadius(planet: Planet) {
  if (planet.name === 'Saturno') return planet.radius * 2.31
  if (planet.name === 'Terra') return planet.radius * 1.035
  return planet.radius
}
