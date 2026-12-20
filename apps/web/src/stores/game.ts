import { create } from 'zustand'
import type { Building } from '../engine/world/types'

export const presets = {
  Low:    { scale: 0.65, distance: 76, reflection: 0, shadows: 0 },
  Medium: { scale: 0.85, distance: 105, reflection: 384, shadows: 0 },
  High:   { scale: 1, distance: 145, reflection: 640, shadows: 1024 },
  Ultra:  { scale: 1.5, distance: 190, reflection: 1024, shadows: 2048 },
}
export type Quality = keyof typeof presets
export type Screen = 'title' | 'loading' | 'playing' | 'paused' | 'inspect' | 'error'
interface Game {
  screen: Screen
  ready: boolean
  captured: boolean
  target: Building | null
  quality: Quality
  sensitivity: number
  stats: { x: number, y: number, z: number, yaw: number, fps: number, district: string }
}

export const useGame = create<Game>(() => ({
  screen: 'title',
  ready: false,
  captured: false,
  target: null,
  quality: 'High',
  sensitivity: 1,
  stats: { x: 0, y: 0, z: 0, yaw: 0, fps: 0, district: '' },
}))

export function enterWorld() {
  useGame.setState({ screen: useGame.getState().ready ? 'playing' : 'loading' })
  try {
    // Request within the click gesture, even when the 3D bundle is still loading.
    document.getElementById('root')!.requestPointerLock?.()?.catch(() => {
      useGame.setState({ captured: false })
    })
  } catch {
    useGame.setState({ captured: false })
  }
}

export function leavePlay(screen: Exclude<Screen, 'loading' | 'playing'>) {
  useGame.setState(screen === 'title' ? { screen, ready: false, target: null } : { screen })
  if (document.pointerLockElement) document.exitPointerLock()
}
