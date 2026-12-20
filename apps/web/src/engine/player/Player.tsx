import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  CapsuleCollider, CuboidCollider, RigidBody, useBeforePhysicsStep, type RapierRigidBody,
} from '@react-three/rapier'
import { Group, Vector3 } from 'three'
import { useGame } from '../../stores/game'
import { city } from '../world'
import { bodyHeight, movement, radius, verticalSpeed } from './movement'
import { createPicker, districtAt } from './interaction'

function useInput() {
  const controls = useRef({ keys: new Set<string>(), jump: false, yaw: city.spawn.yaw, pitch: 0.09 })
  useEffect(() => {
    const input = controls.current
    function release() {
      input.keys.clear()
      input.jump = false
    }
    function down(event: KeyboardEvent) {
      if (useGame.getState().screen !== 'playing' || event.ctrlKey || event.altKey) return
      input.keys.add(event.code)
      if (event.code === 'Space') {
        event.preventDefault()
        if (!event.repeat) input.jump = true
      }
    }
    function up(event: KeyboardEvent) {
      input.keys.delete(event.code)
    }
    function look(event: MouseEvent) {
      const { captured, sensitivity, screen } = useGame.getState()
      if (screen !== 'playing' || (!captured && !(event.buttons & 1))) return
      input.yaw -= event.movementX * 0.002 * sensitivity
      input.pitch = Math.max(-1.5, Math.min(1.5, input.pitch - event.movementY * 0.002 * sensitivity))
    }
    const unsubscribe = useGame.subscribe((state, prev) => {
      if (state.screen !== prev.screen) release()
    })
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('mousemove', look)
    return () => {
      unsubscribe()
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('mousemove', look)
    }
  }, [])
  return controls
}

export function Player() {
  const body = useRef<RapierRigidBody>(null)
  const eyes = useRef<Group>(null)
  const input = useInput()
  const pick = useMemo(() => createPicker(city.buildings), [])
  const direction = useMemo(() => new Vector3(), [])
  const monitor = useRef({ frames: 0, time: 0, sample: 0, fps: 0 })

  useBeforePhysicsStep(() => {
    const player = body.current
    if (!player || useGame.getState().screen !== 'playing') return
    const { keys, yaw, jump } = input.current
    const { x, z } = movement(keys, yaw)
    const y = verticalSpeed(player.translation().y, player.linvel().y, jump)
    input.current.jump = false
    player.setLinvel({ x, y, z }, true)
  })

  useFrame(({ camera }, dt) => {
    const { screen, target, ready } = useGame.getState()
    if (!eyes.current || (screen !== 'playing' && screen !== 'loading')) return
    const { pitch, yaw } = input.current
    eyes.current.getWorldPosition(camera.position)
    camera.rotation.set(pitch, yaw, 0, 'YXZ')
    const selected = pick(camera.position, camera.getWorldDirection(direction))
    if (selected !== target) useGame.setState({ target: selected })

    const meter = monitor.current
    meter.sample += dt
    meter.time += dt
    meter.frames++
    if (meter.time >= 0.75) {
      meter.fps = Math.round(meter.frames / meter.time)
      meter.frames = meter.time = 0
    }
    if (!ready || meter.sample >= 0.1) {
      const { x, y, z } = camera.position
      const district = districtAt(x, z, city.buildings)
      useGame.setState({ ready: true, screen: 'playing', stats: { x, y, z, yaw, fps: meter.fps, district } })
      meter.sample = 0
    }
  })

  return <RigidBody ref={body} colliders={false} position={[city.spawn.x, bodyHeight/2, city.spawn.z]}
    lockRotations friction={0} ccd canSleep={false}>
    <CapsuleCollider args={[bodyHeight/2 - radius, radius]} friction={0}/>
    <group ref={eyes} position={[0, 0.78, 0]}/>
  </RigidBody>
}

export function Collisions() {
  const { edge } = city
  return <RigidBody type="fixed" colliders={false} friction={0}>
    <CuboidCollider args={[edge, 1, edge]} position={[0,-1,0]}/>
    {[-edge, edge].map(side => <group key={side}>
      <CuboidCollider args={[edge, 4, 0.2]} position={[0, 4, side]}/>
      <CuboidCollider args={[0.2, 4, edge]} position={[side, 4, 0]}/>
    </group>)}
    {city.buildings.map(b =>
      <CuboidCollider key={b.id} args={[b.width/2,b.height/2,b.depth/2]}
        position={[b.x,b.height/2,b.z]}/>)}
    {city.streetlights.map(({x,z}, index) =>
      <CuboidCollider key={index} args={[.1,2.65,.1]} position={[x,2.65,z]}/>)}
  </RigidBody>
}
