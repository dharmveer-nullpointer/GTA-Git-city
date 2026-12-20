import type { CityBatches } from './batches'
import type { World } from '../world/types'

export function streets(city: World, batch: CityBatches) {
  const { edge, blockSize } = city
  const { light, metal, halo } = batch
  const add = batch.add.bind(batch)

  for (const { x, z } of city.buildings) {
    const size = blockSize - 8
    add(batch.pavement, '#cad1f0', x, .05, z, size, .1, size)
    for (let side=0; side<4; side++) {
      const yaw = side*Math.PI/2
      const dx = Math.sin(yaw), dz = Math.cos(yaw)
      const sx = x + dx*size/2, sz = z + dz*size/2
      add(metal, '#8497b2', sx, .064, sz, size, .128, .22, yaw)
      add(light, '#738caf', sx+dx*.56, .012, sz+dz*.56, size-.8,.02,.1,yaw)
    }
  }

  for (const { x, z, yaw, color } of city.streetlights) {
    const dx = Math.sin(yaw), dz = Math.cos(yaw)
    add(metal, '#304261', x, 2.65, z, .115, 5.3, .115)
    add(metal, '#364661', x, .62, z, .24, 1.24, .24)
    add(light, color, x, 1.23, z, .245, .12, .245)
    add(metal, '#697a9c', x+dx*.78, 5.3, z+dz*.78, .34, .14, 1.8, yaw)
    add(light, '#d2faff', x+dx*1.08, 5.2, z+dz*1.08, .36, .1, 1.24, yaw)
    add(halo, '#7DD5FF', x+dx, 5.14, z+dz, 4, 3.5, 1, yaw+Math.PI/2)
    add(halo, '#81bdff', x+dx*1.7, .025, z+dz*1.7, 7.5, 7.5, 1, yaw,-Math.PI/2)
  }

  for (const line of city.streets) {
    for (const start of city.streets.slice(0,-1)) {
      for (const turn of [false,true]) {
        function stripe(t: number, offset: number, length: number, width: number, color: string) {
          const a = start + t, b = line + offset
          add(batch.markings, color, turn ? b : a, .018, turn ? a : b,
            turn ? width : length, turn ? length : width, 1, 0, -Math.PI/2)
        }
        for (const s of [-1,1]) {
          stripe(blockSize/2, s*.125, blockSize-14, .075, '#eaa669')
          stripe(blockSize/2+s*6.48, s*1.8, .14, 3.1, '#a2b1ca')
          for (let mark=-3; mark<=3; mark++) {
            stripe(blockSize/2+s*7.85, mark*.95, 1.5, .42, '#849abb')
          }
        }
      }
    }
  }
  for (const side of [-edge, edge]) {
    for (const y of [.55, 1.1]) {
      add(metal, '#435475', 0, y, side, edge*2,.4,.4)
      add(metal, '#435475', side, y, 0, .4,.4,edge*2)
      add(light, '#ef6197', 0, y+.22, side, edge*2,.06,.42)
      add(light, '#ef6197', side, y+.22, 0, .42,.06,edge*2)
    }
  }
}
