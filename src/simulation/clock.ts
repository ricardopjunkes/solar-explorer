import type { SimulationSpeed } from './controls'

export function stepSimulationTime(
  time: number,
  delta: number,
  speed: SimulationSpeed,
  running: boolean,
  resumed: boolean,
) {
  if (!running || resumed) return time
  return time + Math.max(0, Math.min(delta, 1 / 20)) * speed
}
