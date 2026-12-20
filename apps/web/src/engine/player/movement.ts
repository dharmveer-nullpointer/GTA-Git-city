export const bodyHeight = 1.8
export const radius = 0.42
export const gravity = -22

export function movement(keys: Set<string>, yaw: number) {
  const forward = Number(keys.has('KeyW')) - Number(keys.has('KeyS'))
  const right = Number(keys.has('KeyD')) - Number(keys.has('KeyA'))
  const speed = keys.has('ShiftLeft') || keys.has('ShiftRight') ? 9 : 4.8
  const scale = speed / (Math.hypot(forward, right) || 1)
  const sin = Math.sin(yaw), cos = Math.cos(yaw)
  return {
    x: (right * cos - forward * sin) * scale,
    z: (-right * sin - forward * cos) * scale,
  }
}

export function verticalSpeed(height: number, speed: number, jump: boolean) {
  // All walking surfaces use the same physics plane.
  return jump && height <= bodyHeight / 2 + 0.02 && Math.abs(speed) < 0.15 ? 8.1 : speed
}
