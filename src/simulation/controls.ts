export const simulationSpeeds = [.25, .5, 1, 2, 4] as const
export type SimulationSpeed = typeof simulationSpeeds[number]

export interface CameraRequest {
  planet: string | null
  revision: number
}
