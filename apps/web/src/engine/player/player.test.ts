import { describe, expect, it } from 'vitest'
import { Vector3 } from 'three'
import { city } from '../world'
import { createPicker, districtAt } from './interaction'
import { movement, verticalSpeed } from './movement'

describe('first person movement', () => {
  it('walks relative to the camera and cancels opposing inputs', () => {
    const {x, z} = movement(new Set(['KeyW']), Math.PI/2)
    expect(x).toBeCloseTo(-4.8)
    expect(z).toBeCloseTo(0)
    const stopped = movement(new Set(['KeyA','KeyD','KeyS','KeyW']), 1)
    expect(Math.hypot(stopped.x,stopped.z)).toBe(0)
  })

  it('normalizes diagonals and supports both shift keys', () => {
    const keys = ['KeyD','KeyS']
    const walk = movement(new Set(keys), 1.43)
    expect(Math.hypot(walk.x,walk.z)).toBeCloseTo(4.8)
    for (const shift of ['ShiftLeft','ShiftRight']) {
      const sprint = movement(new Set([...keys,shift]), 1.43)
      expect(Math.hypot(sprint.x,sprint.z)).toBeCloseTo(9)
    }
  })

  it('jumps only at ground level and preserves airborne velocity', () => {
    expect(verticalSpeed(.9,0,true)).toBeGreaterThan(0)
    expect(verticalSpeed(1.4,0,true)).toBe(0)
    expect(verticalSpeed(1.1,-3,true)).toBe(-3)
    expect(verticalSpeed(.91,1,true)).toBe(1)
  })
})

describe('interaction', () => {
  it('puts a nearby inspectable file in view at spawn', () => {
    const { spawn, buildings } = city
    const eye = new Vector3(spawn.x,1.68,spawn.z)
    const look = new Vector3(-Math.sin(spawn.yaw),.09,-Math.cos(spawn.yaw)).normalize()
    expect(createPicker(buildings)(eye,look)?.name).toBe('engine.ts')
    expect(districtAt(spawn.x,spawn.z,buildings)).toBe('Data')
  })

  it('chooses the nearest visible facade and limits reach', () => {
    const back = { ...city.buildings[0], x:0, z:-20 }
    const front = { ...city.buildings[1], x:0, z:-8 }
    const pick = createPicker([back,front])
    const eye = new Vector3(0,1.68,0)
    expect(pick(eye,new Vector3(0,0,-1))).toBe(front)
    expect(pick(eye,new Vector3(0,1,0))).toBeNull()
    expect(pick(new Vector3(0,1.68,30),new Vector3(0,0,-1))).toBeNull()
  })
})
