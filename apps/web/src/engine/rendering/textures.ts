import { CanvasTexture, SRGBColorSpace } from 'three'
import { randomStream } from '../world/generate'
import type { Building } from '../world/types'

function canvas(size: number, height = size) {
  const surface = document.createElement('canvas')
  surface.width = size
  surface.height = height
  return surface.getContext('2d')!
}

function texture(ctx: CanvasRenderingContext2D) {
  const map = new CanvasTexture(ctx.canvas)
  map.colorSpace = SRGBColorSpace
  map.anisotropy = 4
  return map
}

function fill(ctx: CanvasRenderingContext2D, color: string, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = color
  ctx.fillRect(x, y, w, h)
}

function grain(ctx: CanvasRenderingContext2D, seed: number, amount: number) {
  const random = randomStream(seed)
  const image = ctx.getImageData(0, 0, ctx.canvas.width, ctx.canvas.height)
  for (let i = 0; i < image.data.length; i += 4) {
    const change = (random() - 0.5) * amount
    for (let c = 0; c < 3; c++) image.data[i + c] += change
  }
  ctx.putImageData(image, 0, 0)
}

export function windows(style: number) {
  const ctx = canvas(512)
  const random = randomStream(102 + style)
  const count = [12, 9, 8, 14][style]
  const width = 512/count
  const gap = [3, 5, 10, 2][style]
  fill(ctx, '#101932', 0, 0, 512, 512)
  for (let y = 0; y < 512; y += 128) {
    fill(ctx, '#233251', 0, y, 512, 4)
    fill(ctx, '#060d20', 0, y+5, 512, 98)
    const warm = random() < 0.22
    for (let column = 0; column < count; column++) {
      const x = width*column + gap
      const w = width - gap*2
      const light = random()
      const color = light > .78 ? (warm ? '#ffc89a' : '#7adeff') :
        light > .6 ? (warm ? '#915988' : '#547fcf') : '#253966'
      const glass = ctx.createLinearGradient(0, y, 0, y+96)
      glass.addColorStop(0, color)
      glass.addColorStop(1, light > .78 ? '#374578' : '#0a1432')
      ctx.fillStyle = glass
      ctx.fillRect(x, y+10, w, 86)
      if (light > .78) fill(ctx, '#edffff', x+4, y+17, w-8, 4)
      for (let i=0; i<3; i++) {
        const h = random()*26
        fill(ctx, '#07152aa0', x+random()*(w-9), y+96-h, 9, h)
      }
      if (random() < .22) {
        for (let n=0; n<9; n++) fill(ctx, '#111631c0', x, y+10+n*6, w, 4)
      }
      fill(ctx, '#101733', x, y+39, w, 4)
      if (style === 1 || style === 3) fill(ctx, '#334069', x-3, y, 2, 128)
    }
    fill(ctx, '#394a70', 0, y+103, 512, 2)
    fill(ctx, '#080c20', 0, y+110, 512, 10)
  }
  grain(ctx, 17, 10)
  return texture(ctx)
}

export function lobby() {
  const ctx = canvas(1024, 384)
  fill(ctx, '#0b1125', 0, 0, 1024, 384)
  for (let i = 0; i < 16; i++) {
    const x = i * 64
    const door = i >= 6 && i < 10
    const glass = ctx.createLinearGradient(0, 110, 0, 384)
    glass.addColorStop(0, door ? '#298ca2' : '#33598a')
    glass.addColorStop(.14, '#112343')
    glass.addColorStop(.72, '#172945')
    glass.addColorStop(1, '#396090')
    ctx.fillStyle = glass
    ctx.fillRect(x+3, 127, 58, door ? 252 : 213)
    fill(ctx, '#a9faff', x+3, 127, 58, 3)
    fill(ctx, '#637493', x+3, 215, 58, 2)
    fill(ctx, '#0e182b', x+3, 230, 58, 12)
    fill(ctx, '#95d8ff', x+3, 245, 58, 1)
    if (!door) {
      for (let n = 0; n < 10; n++) fill(ctx, '#0d1636bf', x+3, 140+n*5, 58, 2)
      fill(ctx, '#1f3151', x+1, 344, 62, 26)
    }
    if (i === 7 || i === 8) fill(ctx, '#dcfaff', i===7 ? 499 : 521, 224, 4, 60)
  }
  for (let x=0; x<1024; x+=128) {
    fill(ctx, '#1e2946', x+2, 16, 124, 99)
    for (let n=0; n<14; n++) fill(ctx, '#10192f', x+9, 29+n*5, 106, 3)
  }
  grain(ctx, 21, 11)
  return texture(ctx)
}

export function pavement() {
  const ctx = canvas(512)
  fill(ctx, '#324466', 0, 0, 512, 512)
  for (let y=0; y<512; y+=64) {
    for (let x=0; x<512; x+=64) {
      fill(ctx, '#101a33', x, y, 64, 64)
      fill(ctx, '#516083', x+1, y+1, 63, 63)
      fill(ctx, '#344668', x+2, y+2, 62, 62)
    }
  }
  grain(ctx, 3, 22)
  return texture(ctx)
}

export function halo() {
  const ctx = canvas(128)
  const glow = ctx.createRadialGradient(64,64,0,64,64,64)
  glow.addColorStop(0, '#ffffffd0')
  glow.addColorStop(.18, '#ffffff60')
  glow.addColorStop(.52, '#ffffff1b')
  glow.addColorStop(1, '#ffffff00')
  ctx.fillStyle = glow
  ctx.fillRect(0,0,128,128)
  return texture(ctx)
}

// Pack all nameplates into one map so signs share a draw call.
export function plates(buildings: Building[]) {
  const ctx = canvas(2048, 128 * Math.ceil(buildings.length/4))
  buildings.forEach((b,i) => {
    ctx.save()
    ctx.translate((i%4)*512, Math.floor(i/4)*128)
    const color = b.district.color
    fill(ctx, '#071027', 0, 0, 512, 128)
    fill(ctx, color, 0, 0, 8, 128)
    fill(ctx, color, 0, 0, 512, 3)
    fill(ctx, color, 0, 125, 512, 3)
    ctx.fillStyle = color
    ctx.font = 'bold 21px monospace'
    ctx.fillText(b.district.name.toUpperCase()+'  //  '+String(i+1).padStart(2,'0'), 30, 37)
    ctx.shadowBlur = 15
    ctx.shadowColor = color
    ctx.fillStyle = '#f2fbff'
    ctx.font = 'bold 54px monospace'
    ctx.fillText(b.name, 28, 99, 370)
    ctx.fillStyle = color
    ctx.font = 'bold 48px monospace'
    ctx.fillText('>_', 425, 85)
    ctx.restore()
  })
  return texture(ctx)
}

export function billboard(style: number, name: string) {
  const ctx = canvas(512)
  fill(ctx, '#061032', 0, 0, 512,512)
  for (let y=0; y<512; y+=8) fill(ctx, '#182849', 0, y, 512, 3)
  ctx.shadowColor = '#ffffff'
  ctx.shadowBlur = 22
  ctx.strokeStyle = 'white'
  ctx.lineWidth = 5
  ctx.strokeRect(8,8,496,496)
  ctx.textAlign = 'center'
  ctx.fillStyle = '#ffffff'
  ctx.font = 'bold 206px monospace'
  ctx.fillText(['</>', '{ }', '>_', '[ ]'][style % 4], 256, 307)
  ctx.font = 'bold 28px monospace'
  ctx.fillText(name.toUpperCase().split('').join(' '),256,421,440)
  for (let i = 0; i < 22; i++) fill(ctx, '#ffffff', 52+i*19, 63, 9, 5)
  return texture(ctx)
}
