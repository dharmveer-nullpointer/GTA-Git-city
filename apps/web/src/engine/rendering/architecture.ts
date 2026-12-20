import { CityBatches } from './batches'
import type { World } from '../world/types'
import { randomStream } from '../world/generate'
import { streets } from './streets'

const steel = '#405071'
const charcoal = '#1e2947'

export function buildCity(city: World) {
  const batch = new CityBatches(city)
  const { light, metal } = batch
  const add = batch.add.bind(batch)
  const random = randomStream(city.seed + 1)

  city.buildings.forEach((b, index) => {
    const { x, z, height:h, width:w, depth:d, style, district } = b
    const neon = district.color
    const trim = style === 1 ? '#e796ff' : '#72dfff'
    add(batch.lobby, '#ffffff', x, 2.5, z, w, 5, d)
    b.tiers.forEach(({ width, depth, y, height }, i) => {
      const glass = batch.glass[(style + (i%2===1 ? 1 : 0))%4]
      add(glass, '#ffffff', x, y+height/2, z, width, height, depth)
      add(metal, steel, x, y, z, width+.44, .4, depth+.44)
      if (style%2 === 0 || i === 0) add(light, neon, x, y+.25, z, width+.4, .085, depth+.4)
    })
    const roof = b.tiers.at(-1)!
    add(metal, charcoal, x, h+.3, z, roof.width+.35, .65, roof.depth+.35)
    add(light, neon, x, h+.7, z, roof.width+.29, .15, roof.depth+.29)
    add(metal, steel, x, h+1.4, z, w*.73, 1.6, d*.65)
    add(metal, charcoal, x+1, h+2.8, z, w*.43, 1.7, d*.35)
    const spire = 4+random()*10
    add(metal, steel, x, h+spire/2, z, .17, spire, .17)
    add(light, '#ff4163', x, h+spire, z, .26, .4, .26)

    for (let side=0; side<4; side++) {
      const yaw = side*Math.PI/2
      const dx = Math.sin(yaw), dz = Math.cos(yaw)
      const width = side%2 ? d : w
      const offset = (side%2 ? w : d)/2
      const sx = x + dx*offset, sz = z + dz*offset
      const column = width/2-.35
      const length = style === 2 ? b.tiers[0].height+5 : h
      add(metal, steel, sx+column*dz, length/2, sz-column*dx, .77, length, .42, yaw)
      add(light, neon, sx+column*dz+dx*.22, length/2+.5, sz-column*dx+dz*.22, .08,length-.8,.06,yaw)
      if (style%2 === 1) {
        for (const s of [-1,1]) {
          const t = s*width*.28
          const top = style === 1 ? h+3 : h
          add(metal, charcoal, sx+t*dz, (top+5)/2, sz-t*dx, .48, top-5, .6, yaw)
          if (style === 1) add(light, trim, sx+t*dz+dx*.32, top-3, sz-t*dx+dz*.32, .18, 6, .05, yaw)
        }
      }
      for (const s of [-1,1]) {
        const t = s*width*.145
        add(metal, steel, sx+t*dz, 1.8, sz-t*dx, .28, 3.6, .36, yaw)
        add(light, neon, sx+t*dz+dx*.2, 1.82, sz-t*dx+dz*.2, .08, 3.15, .06, yaw)
      }
      add(metal, charcoal, sx+dx*.54, 4.17, sz+dz*.54, 6.2, 1.55, 1.65, yaw)
      add(light, trim, sx+dx*1.37, 3.46, sz+dz*1.37, 6.2, .09, .05, yaw)
      add(batch.halo, trim, sx+dx*1.43, 3.46, sz+dz*1.43, 10, 2.4, 1, yaw)
      add(batch.halo, neon, sx+dx*1.5, .123, sz+dz*1.5, 9, 6, 1, yaw, -Math.PI/2)
      batch.plate(index, sx+dx*1.38, sz+dz*1.38, yaw)
      if (side === (index%2 ? 0 : 2) || side === (index%2 ? 3 : 1)) {
        const size = 5+style
        const y = 6+size/2
        add(metal, steel, sx+dx*.22, y, sz+dz*.22, size+.36,size+.36,.46,yaw)
        add(batch.screens[city.districts.indexOf(district)], neon, sx+dx*.46,y,sz+dz*.46,size,size,1,yaw)
        add(batch.halo, neon, sx+dx*.5, y,sz+dz*.5,size*1.9,size*1.9,1,yaw)
      }
    }
  })
  // Non-interactive skyline beyond the guardrails.
  for (let i=0; i<104; i++) {
    const angle = i/104*Math.PI*2
    const r = city.edge + 21 + random()*28
    const x = Math.sin(angle)*r, z = Math.cos(angle)*r
    if (Math.max(Math.abs(x),Math.abs(z)) < city.edge+9) continue
    const h = 15+random()*56
    const size = 7+random()*10
    for(let y=0; y<h; y+=14) add(batch.glass[i%4], '#818ccc', x,y+7,z,size,14,size)
  }
  streets(city, batch)
  return batch.build()
}
