interface PlanetFacts {
  slug: string
  description: string
  fact: string
  diameter: number
  mass: number
  gravity: number
  temperature: number
  distance: number
  rotation: number
  orbit: number
  giant?: true
}

export const factSources = {
  parameters: 'https://ssd.jpl.nasa.gov/planets/phys_par.html',
  distance: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/',
  temperatures: 'https://science.nasa.gov/resource/solar-system-temperatures/',
}

// Diâmetros equatoriais arredondados (km), massas (10²⁴ kg), gravidades
// equatoriais (m/s²), temperaturas médias (°C), semieixos (10⁶ km),
// rotações siderais (dias) e períodos orbitais siderais (anos terrestres).
export const planetFacts: Readonly<Record<string, PlanetFacts>> = {
  Mercúrio: {
    slug: 'mercury', description: 'Planeta rochoso, pequeno e coberto de crateras. É o mais próximo do Sol.',
    fact: 'Um ano em Mercúrio dura cerca de 88 dias terrestres, mas seu dia solar dura cerca de 176 dias terrestres.',
    diameter: 4881, mass: .330103, gravity: 3.70, temperature: 167, distance: 57.9, rotation: 58.6462, orbit: .2408467,
  },
  Vênus: {
    slug: 'venus', description: 'Planeta rochoso envolto por uma atmosfera densa, com nuvens que ocultam a superfície.',
    fact: 'Seu forte efeito estufa o torna o planeta mais quente. Uma rotação sideral leva mais tempo do que uma órbita.',
    diameter: 12104, mass: 4.86731, gravity: 8.87, temperature: 464, distance: 108.2, rotation: -243.018, orbit: .61519726,
  },
  Terra: {
    slug: 'earth', description: 'Terceiro planeta a partir do Sol, com superfície rochosa e oceanos de água líquida.',
    fact: 'A Terra é o único planeta onde se conhece vida. Uma rotação em relação às estrelas leva cerca de 23 horas e 56 minutos.',
    diameter: 12756, mass: 5.97217, gravity: 9.80, temperature: 15, distance: 149.6, rotation: .99726968, orbit: 1.0000174,
  },
  Marte: {
    slug: 'mars', description: 'Planeta rochoso cuja poeira rica em óxidos de ferro dá à superfície sua cor avermelhada.',
    fact: 'O Monte Olimpo, em Marte, é o maior vulcão do Sistema Solar.',
    diameter: 6792, mass: .641691, gravity: 3.71, temperature: -65, distance: 228, rotation: 1.02595676, orbit: 1.8808476,
  },
  Júpiter: {
    slug: 'jupiter', description: 'O maior planeta do Sistema Solar é um gigante gasoso com faixas de nuvens.',
    fact: 'A Grande Mancha Vermelha é uma tempestade. Apesar do tamanho de Júpiter, sua rotação leva menos de dez horas.',
    diameter: 142984, mass: 1898.125, gravity: 24.79, temperature: -110, distance: 778.5, rotation: .41354, orbit: 11.862615, giant: true,
  },
  Saturno: {
    slug: 'saturn', description: 'Gigante gasoso conhecido por seu extenso sistema de anéis.',
    fact: 'Seus anéis são formados principalmente por partículas de gelo, com material rochoso e poeira.',
    diameter: 120536, mass: 568.317, gravity: 10.44, temperature: -140, distance: 1432, rotation: .44401, orbit: 29.447498, giant: true,
  },
  Urano: {
    slug: 'uranus', description: 'Gigante de gelo de tonalidade azul-esverdeada, com o eixo de rotação quase no plano orbital.',
    fact: 'Seu eixo inclinado cerca de 98° produz estações extremas ao longo de uma órbita de cerca de 84 anos terrestres.',
    diameter: 51118, mass: 86.8099, gravity: 8.87, temperature: -195, distance: 2867, rotation: -.71833, orbit: 84.016846, giant: true,
  },
  Netuno: {
    slug: 'neptune', description: 'Gigante de gelo e o mais distante dos oito planetas, com uma atmosfera de ventos intensos.',
    fact: 'Netuno foi localizado após previsões matemáticas baseadas nas perturbações observadas na órbita de Urano.',
    diameter: 49528, mass: 102.4092, gravity: 11.15, temperature: -200, distance: 4515, rotation: .67125, orbit: 164.79132, giant: true,
  },
}

export const formatNumber = (value: number, digits = 2) =>
  new Intl.NumberFormat('pt-BR', { maximumFractionDigits: digits }).format(value)

export function formatMass(mass: number) {
  const exponent = Math.floor(Math.log10(mass)) + 24
  const mantissa = formatNumber(mass * 10 ** (24 - exponent), 3)
  return { mantissa, exponent }
}

export function temperatureReference(facts: PlanetFacts) {
  return facts.giant ? 'Média atmosférica em pressão equivalente a 1 atm na Terra' : 'Média da superfície'
}
