import { describe, expect, it } from 'vitest'
import { generateWorld } from './generate'
import { demo } from './mock'

describe('seeded generation', () => {
  const world = generateWorld(demo, 2049)
  it('replays the same seed without relying on object identity', () => {
    const replay = generateWorld(structuredClone(demo), 2049)
    expect(replay).toEqual(world)
    expect(JSON.parse(JSON.stringify(world))).toEqual(world)
    const variant = generateWorld(demo, 1)
    expect(variant).not.toEqual(world)
    expect(variant.buildings.map(b => b.id)).toEqual(world.buildings.map(b => b.id))
  })

  it('maps each mock file exactly once, with a valid district and unique ID', () => {
    const { buildings, districts } = world
    expect(districts).toHaveLength(4)
    expect(buildings.length).toBeGreaterThanOrEqual(30)
    expect(new Set(buildings.map(b => b.id)).size).toBe(buildings.length)
    expect(buildings.map(b => b.sourceFileId).sort()).toEqual(demo.files.map(f => f.id).sort())
    for (const b of buildings) expect(districts).toContainEqual(b.district)
  })

  it('reserves roads, sidewalks and clear spawn space across seeds', () => {
    for (let seed=0; seed<20; seed++) {
      const { buildings, spawn, streets } = generateWorld(demo, seed)
      const lots = new Set<string>()
      for (const b of buildings) {
        lots.add(`${b.x},${b.z}`)
        expect(Math.abs(b.x-spawn.x) - b.width/2).toBeGreaterThan(1)
        const clearance = Math.min(...streets.flatMap(s => [
          Math.abs(b.x - s) - b.width/2, Math.abs(b.z - s) - b.depth/2,
        ]))
        expect(clearance).toBeGreaterThanOrEqual(5.5)
        expect(b.height).toBeGreaterThan(5)
      }
      expect(lots.size).toBe(buildings.length)
    }
  })

  it('rejects empty snapshots and accepts a single root file', () => {
    expect(() => generateWorld({ ...demo, files: [] }, 12)).toThrow()
    const one = generateWorld({ ...demo, files: [{ ...demo.files[0], path: 'root.js' }] }, 12)
    expect(one.districts[0].name).toBe('Root')
    expect(one.buildings).toHaveLength(1)
  })
})
