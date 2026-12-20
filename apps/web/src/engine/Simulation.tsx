import { Suspense, useEffect } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { Physics } from '@react-three/rapier'
import { NoToneMapping } from 'three'
import { presets, useGame, leavePlay } from '../stores/game'
import { Environment } from './rendering/Environment'
import { Player, Collisions } from './player/Player'
import { gravity } from './player/movement'

function ContextMonitor() {
  const gl = useThree(state => state.gl)
  useEffect(() => {
    function lost() { leavePlay('error') }
    gl.domElement.addEventListener('webglcontextlost', lost)
    return () => gl.domElement.removeEventListener('webglcontextlost', lost)
  }, [gl])
  return null
}

export default function Simulation() {
  const running = useGame(state => state.screen === 'playing' || state.screen === 'loading')
  const scale = useGame(state => presets[state.quality].scale)
  return <Canvas camera={{ fov: 74, near: .06 }} dpr={scale}
    frameloop={running ? 'always' : 'demand'}
    gl={{ alpha: false, antialias: true, toneMapping: NoToneMapping, powerPreference: 'high-performance' }}>
    <ContextMonitor/>
    <Suspense fallback={null}>
      <Physics gravity={[0,gravity,0]} timeStep={1/60} paused={!running} updatePriority={-1}>
        <Collisions/>
        <Player/>
      </Physics>
      <Environment/>
    </Suspense>
  </Canvas>
}
