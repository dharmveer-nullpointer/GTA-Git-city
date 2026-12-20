import type { Building, District, RepositorySnapshot, World } from './types'

// Mulberry32. Keep layout and visual random streams independent.
export function randomStream(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let value = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    value ^= value + Math.imul(value ^ (value >>> 7), 61 | value)
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}

const palette = ['#b292ff', '#fa75d5', '#48ebff', '#8184ff', '#ff9857']

export function generateWorld(snapshot: RepositorySnapshot, seed: number): World {
  const random = randomStream(seed)
  const blockSize = 26
  const groups = new Map<string, typeof snapshot.files>()
  for (const file of snapshot.files) {
    const folder = file.path.split('/').at(-2) ?? 'root'
    if (!groups.has(folder)) groups.set(folder, [])
    groups.get(folder)!.push(file)
  }
  if (!groups.size) throw new Error('A world needs at least one file.')
  const districtSize = Math.ceil(Math.sqrt(Math.max(...Array.from(groups.values(), g => g.length))))
  const districtColumns = Math.ceil(Math.sqrt(groups.size))
  const side = districtColumns * districtSize
  const origin = Math.floor(side / 2)
  const streets = Array.from({ length: side + 1 }, (_, i) => (i - origin) * blockSize)
  const districts: District[] = []
  const buildings: Building[] = []
  for (const [folder, files] of groups) {
    const i = districts.length
    const district = {
      id: 'district:' + folder,
      name: folder[0].toUpperCase() + folder.slice(1),
      color: palette[i % palette.length],
    }
    districts.push(district)
    files.forEach((file, j) => {
      const column = (i % districtColumns) * districtSize + j % districtSize
      const row = Math.floor(i / districtColumns) * districtSize + Math.floor(j / districtSize)
      const width = 11 + Math.floor(random() * 5)
      const depth = 11 + Math.floor(random() * 5)
      const height = 5 + 3 * (Math.ceil(Math.max(1, file.lines) / 30) + Math.floor(random() * 5))
      const style = Math.floor(random() * 4)
      const levels = Math.ceil((height - 5) / 12)
      const band = (height - 5) / levels
      buildings.push({
        id: 'building:' + file.id,
        name: file.name,
        sourceFileId: file.id,
        district,
        x: streets[column] + blockSize / 2,
        z: streets[row] + blockSize / 2,
        width, depth, height, style,
        tiers: Array.from({ length: levels }, (_, level) => {
          const inset = style === 2 ? Math.min(level * .8, 3) : 0
          return { y: 5 + level * band, height: band, width: width-inset, depth: depth-inset }
        }),
      })
    })
  }
  const curb = (blockSize - 8) / 2
  const streetlights = buildings.flatMap(({ x, z, district }) =>
    [0, 1, 2, 3].map(side => {
      const yaw = side * Math.PI / 2
      return {
        x: x + Math.sin(yaw) * (curb - .45) + Math.cos(yaw) * (curb - 2),
        z: z + Math.cos(yaw) * (curb - .45) - Math.sin(yaw) * (curb - 2),
        yaw,
        color: district.color,
      }
    }))
  return {
    seed, buildings, districts, streets, streetlights, blockSize,
    edge: Math.max(-streets[0], streets[side]) + 5,
    spawn: { x: -1, z: 29, yaw: -0.46 },
  }
}
