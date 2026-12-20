import { Box3, Ray, Vector3 } from 'three'
import type { Building } from '../world/types'

export function createPicker(buildings: Building[]) {
  const bounds = buildings.flatMap(b => b.tiers.map((tier, i) => ({
    building: b,
    box: new Box3(
      new Vector3(b.x - tier.width/2, i ? tier.y : 0, b.z - tier.depth/2),
      new Vector3(b.x + tier.width/2, tier.y+tier.height, b.z + tier.depth/2),
    ),
  })))
  const hit = new Vector3()
  const ray = new Ray()
  return (origin: Vector3, direction: Vector3) => {
    ray.set(origin, direction)
    let closest = 26
    let target: Building | null = null
    for (let i = 0; i < bounds.length; i++) {
      if (ray.intersectBox(bounds[i].box, hit)) {
        const distance = hit.distanceTo(origin)
        if (distance < closest) {
          closest = distance
          target = bounds[i].building
        }
      }
    }
    return target
  }
}

export function districtAt(x: number, z: number, buildings: Building[]) {
  let closest = Infinity
  let district = ''
  for (const b of buildings) {
    const distance = (b.x - x) ** 2 + (b.z - z) ** 2
    if (distance < closest) {
      closest = distance
      district = b.district.name
    }
  }
  return district
}
