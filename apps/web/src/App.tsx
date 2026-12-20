import { Component, lazy, Suspense, useEffect, type ReactNode } from 'react'
import { Menu } from './ui/Menu'
import { Hud, Inspector } from './ui/Hud'
import { ping } from './ui/audio'
import { leavePlay, useGame } from './stores/game'

const Simulation = lazy(() => import('./engine/Simulation'))

class SceneBoundary extends Component<{children: ReactNode}> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    leavePlay('error')
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

function useSession() {
  useEffect(() => {
    function onLock() {
      const { screen, captured } = useGame.getState()
      const locked = !!document.pointerLockElement
      useGame.setState({ captured: locked })
      if (!locked && captured) pause()
      if (locked && screen !== 'playing' && screen !== 'loading') document.exitPointerLock()
    }
    function pause() {
      const { screen } = useGame.getState()
      if (screen === 'playing' || screen === 'loading') leavePlay('paused')
    }
    function onKey(e: KeyboardEvent) {
      const { screen, target } = useGame.getState()
      if (e.repeat) return
      if (e.code === 'Escape') {
        if (screen === 'inspect') leavePlay('paused')
        else pause()
      }
      if (screen === 'playing' && e.code === 'KeyE' && target) {
        ping()
        leavePlay('inspect')
      }
    }
    document.addEventListener('pointerlockchange', onLock)
    window.addEventListener('blur', pause)
    window.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerlockchange', onLock)
      window.removeEventListener('blur', pause)
      window.removeEventListener('keydown', onKey)
    }
  }, [])
}

export function App() {
  const screen = useGame(state => state.screen)
  useSession()
  return <main onClick={e => { if ((e.target as Element).closest('button')) ping() }}>
    {screen !== 'title' && screen !== 'error' &&
      <SceneBoundary><Suspense fallback={null}><Simulation/></Suspense></SceneBoundary>}
    {(screen === 'title' || screen === 'paused') && <Menu paused={screen === 'paused'}/>}
    {screen === 'loading' && <div role="status" className="loading"><img src="/mark.svg" alt=""/>Generating city</div>}
    {screen === 'playing' && <Hud/>}
    {screen === 'inspect' && <Inspector/>}
    {screen === 'error' && <section className="panel menu-panel" role="alert">
      <h2>City unavailable</h2>
      <p>Check your connection and WebGL 2 support, then reload the game.</p>
      <button className="action primary" onClick={() => location.reload()}>Reload</button>
    </section>}
  </main>
}
