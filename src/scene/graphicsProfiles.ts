export const graphicsProfiles = {
  low: { label: 'Baixo', texture: 512, dpr: 1, segments: 24, stars: 600, orbitSamples: 96, ringSegments: 80 },
  medium: { label: 'Médio', texture: 1024, dpr: 1.5, segments: 40, stars: 1200, orbitSamples: 160, ringSegments: 128 },
  high: { label: 'Alto', texture: 2048, dpr: 1.75, segments: 56, stars: 2000, orbitSamples: 224, ringSegments: 176 },
} as const

export type GraphicsTier = keyof typeof graphicsProfiles
export type GraphicsMode = 'auto' | GraphicsTier
export type GraphicsProfile = typeof graphicsProfiles[GraphicsTier]
