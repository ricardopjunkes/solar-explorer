interface Surface {
  radius: number
  color: string
  texture: string
  spinPeriod: number
}

export interface Planet extends Surface {
  name: string
  distance: number
  angle: number
  eccentricity: number
  orbitalTilt: number
  axialTilt: number
  orbitalPeriod: number
  roughness: number
}

export const sun: Surface = { radius: 2.55, color: '#ffad55', texture: 'sun.jpg', spinPeriod: 95 }

// Distances, sizes, phases and periods are visual parameters. Tilts are in degrees.
export const planets: readonly Planet[] = [
  { name: 'Mercúrio', radius: .45, distance: 5.9, angle: -.45, eccentricity: .206, orbitalTilt: 7.0, axialTilt: .034, orbitalPeriod: 46, spinPeriod: 140, roughness: 1, color: '#a59992', texture: 'mercury.jpg' },
  { name: 'Vênus', radius: .65, distance: 8.5, angle: 2.30, eccentricity: .007, orbitalTilt: 3.4, axialTilt: 177.4, orbitalPeriod: 70, spinPeriod: 195, roughness: .95, color: '#ddac71', texture: 'venus_atmosphere.jpg' },
  { name: 'Terra', radius: .80, distance: 11.3, angle: .75, eccentricity: .017, orbitalTilt: 0, axialTilt: 23.4, orbitalPeriod: 92, spinPeriod: 26, roughness: .78, color: '#619ed6', texture: 'earth_daymap.jpg' },
  { name: 'Marte', radius: .56, distance: 15, angle: 3.68, eccentricity: .094, orbitalTilt: 1.85, axialTilt: 25.2, orbitalPeriod: 121, spinPeriod: 27, roughness: .98, color: '#b76042', texture: 'mars.jpg' },
  { name: 'Júpiter', radius: 1.70, distance: 19.4, angle: 2.79, eccentricity: .049, orbitalTilt: 1.3, axialTilt: 3.1, orbitalPeriod: 205, spinPeriod: 15, roughness: .92, color: '#d0a283', texture: 'jupiter.jpg' },
  { name: 'Saturno', radius: 1.38, distance: 24.2, angle: .39, eccentricity: .052, orbitalTilt: 2.49, axialTilt: 26.7, orbitalPeriod: 276, spinPeriod: 16, roughness: .94, color: '#d7b88c', texture: 'saturn.jpg' },
  { name: 'Urano', radius: .92, distance: 29, angle: 5.47, eccentricity: .047, orbitalTilt: .77, axialTilt: 97.8, orbitalPeriod: 350, spinPeriod: 20, roughness: .96, color: '#87c8cf', texture: 'uranus.jpg' },
  { name: 'Netuno', radius: .87, distance: 34, angle: 4.22, eccentricity: .010, orbitalTilt: 1.77, axialTilt: 28.3, orbitalPeriod: 425, spinPeriod: 19, roughness: .95, color: '#586fc1', texture: 'neptune.jpg' },
]
