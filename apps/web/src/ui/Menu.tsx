import { useEffect, useState } from 'react'
import {
  ArrowLeft, ChevronRight, GitBranch, Globe, Keyboard, LogOut, Maximize, Minimize,
  Play, Settings, Volume2, VolumeX, X,
} from 'lucide-react'
import { enterWorld, leavePlay, presets, useGame, type Quality } from '../stores/game'
import { repository } from '../engine/world'
import { toggleSound, sound as soundEnabled } from './audio'

function QuickActions() {
  const [sound, setSound] = useState(soundEnabled)
  const [full, setFull] = useState(!!document.fullscreenElement)
  const [error, setError] = useState('')
  useEffect(() => {
    const sync = () => setFull(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', sync)
    return () => document.removeEventListener('fullscreenchange', sync)
  }, [])
  async function fullscreen() {
    try {
      if (full) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
      setError('')
    } catch {
      setError('Fullscreen unavailable')
    }
  }
  return <div className="flex items-center gap-3">
    {error && <span role="alert">{error}</span>}
    <button className="square" aria-label={sound ? 'Mute sound' : 'Enable sound'}
      title={sound ? 'Mute sound' : 'Enable sound'} onClick={() => setSound(toggleSound())}>
      {sound ? <Volume2/> : <VolumeX/>}
    </button>
    {document.fullscreenEnabled && <button className="square" onClick={fullscreen}
      aria-label={full ? 'Exit fullscreen' : 'Fullscreen'} title={full ? 'Exit fullscreen' : 'Fullscreen'}>
      {full ? <Minimize/> : <Maximize/>}
    </button>}
  </div>
}

const keys = [
  ['W A S D', 'Move'], ['Mouse', 'Look around'], ['Shift', 'Sprint'],
  ['Space', 'Jump'], ['E', 'Inspect building'], ['Esc', 'Pause / release cursor'],
]

function Controls() {
  return <div>
    {keys.map(([key, action]) => <div className="row" key={key}>
      <span>{action}</span><span>{key.split(' ').map(k => <kbd key={k}>{k}</kbd>)}</span>
    </div>)}
    <p className="help">Aim at a nearby building to inspect its mock source file. If mouse capture is unavailable, drag to look around.</p>
  </div>
}

function Options() {
  const quality = useGame(state => state.quality)
  const sensitivity = useGame(state => state.sensitivity)
  const preset = presets[quality]
  return <>
    <h3>Graphics quality</h3>
    <div className="presets" role="group" aria-label="Graphics quality">
      {(Object.keys(presets) as Quality[]).map(key =>
        <button key={key} aria-pressed={quality === key}
          onClick={() => useGame.setState({ quality: key })}>{key}</button>)}
    </div>
    <div className="row">Render scale <span>{Math.round(preset.scale * 100)}%</span></div>
    <div className="row">View distance <span>{preset.distance} m</span></div>
    <div className="row">Street reflections <span>{preset.reflection || 'Off'}</span></div>
    <div className="row">Shadow map <span>{preset.shadows || 'Off'}</span></div>
    <label className="row" htmlFor="sensitivity">Mouse sensitivity <span>{sensitivity.toFixed(1)}×</span></label>
    <input id="sensitivity" type="range" className="mt-3 w-full" min=".2" max="2" step=".1"
      value={sensitivity} onChange={e => useGame.setState({ sensitivity: Number(e.target.value) })}/>
  </>
}

export function Menu({ paused }: { paused: boolean }) {
  const [panel, setPanel] = useState<'Settings' | 'Controls' | null>(null)
  useEffect(() => {
    function close(event: KeyboardEvent) {
      if (event.code === 'Escape') setPanel(null)
    }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [])
  return <section className={paused ? 'menu paused' : 'menu title'}>
    <header>
      <div className="version"><img src="/mark.svg" alt="GitVerse" /><span>Alpha &nbsp;v0.1.0</span></div>
      <QuickActions/>
    </header>
    {panel ?
      <section className="panel menu-panel" aria-label={panel}>
        <div className="flex justify-between items-center">
          <h2>{panel}</h2>
          <button aria-label="Close" className="square" onClick={() => setPanel(null)}><X/></button>
        </div>
        {panel === 'Controls' ? <Controls/> : <Options/>}
        <button className="back" onClick={() => setPanel(null)}><ArrowLeft size={17}/> Back</button>
      </section>
      : <div className="menu-body">
        {paused ? <h1 className="pause-title">Paused</h1> :
          <>
            <h1><img src="/wordmark.svg" alt="GitVerse" className="wordmark"/></h1>
            <p className="tagline">Don't just read your code. <strong>Enter it.</strong></p>
          </>}
        <nav aria-label={paused ? 'Pause' : 'Main menu'}>
          <button className="action primary" onClick={enterWorld}>
            <Play fill="currentColor"/>{paused ? 'Resume' : 'Enter world'}<i/>
          </button>
          <button className="action" onClick={() => setPanel('Settings')}>
            <Settings/>Settings<ChevronRight/>
          </button>
          <button className="action" onClick={() => setPanel('Controls')}>
            <Keyboard/>Controls<ChevronRight/>
          </button>
          {paused && <button className="action" onClick={() => leavePlay('title')}>
            <LogOut/>Main menu<ChevronRight/>
          </button>}
        </nav>
      </div>}
    <footer>
      <span className="online"><i/> System online</span>
      <span className="world-label"><Globe/>Demo world<b>/</b>
        <span>{repository.name}</span><GitBranch/><span>{repository.branch}</span>
      </span>
    </footer>
  </section>
}
