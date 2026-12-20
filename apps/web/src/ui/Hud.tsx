import { memo } from 'react'
import { Box, FileCode2, GitBranch, Play } from 'lucide-react'
import { city, filesById, repository } from '../engine/world'
import { enterWorld, useGame } from '../stores/game'

const Blocks = memo(function Blocks() {
  return city.buildings.map(b => <rect key={b.id} x={b.x - b.width/2} y={b.z - b.depth/2}
    width={b.width} height={b.depth} fill={b.district.color} fillOpacity=".37" stroke={b.district.color}/>)
})

export function Hud() {
  const { x, y, z, fps, yaw, district } = useGame(state => state.stats)
  const target = useGame(state => state.target)
  const captured = useGame(state => state.captured)
  return <div className="hud">
    <div className="hud-top flex items-start justify-between">
      <div>
        <div className="flex gap-2 items-center"><img width="22" src="/mark.svg" alt="GitVerse"/>
          {repository.name}<GitBranch size={14}/>{repository.branch}
        </div>
        <div className="mt-2 uppercase text-cyan-200">Explorer &nbsp; / &nbsp; Demo</div>
      </div>
      <div className="text-right">
        <div className="text-cyan-200" data-testid="fps">{fps || '—'} FPS</div>
        <div data-testid="position" className="mt-2">X {x.toFixed(1)} &nbsp; Y {y.toFixed(1)} &nbsp; Z {z.toFixed(1)}</div>
      </div>
    </div>
    <div className={'reticle' + (target ? ' locked' : '')}><i/></div>
    {target && <div className="hint"><kbd>E</kbd> Inspect <strong>{target.name}</strong></div>}
    <div className="hud-bottom">
      <div className="map">
        <svg viewBox="-90 -90 180 180" aria-label="Minimap">
          <Blocks/>
          <path d="M0 -8L6 6 0 3 -6 6Z" fill="white" stroke="#05f7ff" strokeWidth="2"
            transform={`translate(${x} ${z}) rotate(${-yaw * 180 / Math.PI})`}/>
        </svg>
        {district} District
      </div>
      <div className="guide">
        {!captured && <span>Drag to look</span>}
        <span><kbd>WASD</kbd> Move</span><span><kbd>Shift</kbd> Sprint</span>
        <span><kbd>Space</kbd> Jump</span><span><kbd>E</kbd> Inspect</span><span><kbd>Esc</kbd> Pause</span>
      </div>
    </div>
  </div>
}

export function Inspector() {
  const target = useGame(state => state.target)!
  const file = filesById.get(target.sourceFileId)!
  return <section className="panel inspector" aria-label="Building inspection">
    <div className="eyebrow flex gap-2 items-center"><Box size={16}/>{target.district.name} District / Mock data</div>
    <h2 className="flex items-center gap-3"><FileCode2/>{file.name}</h2>
    <p className="path">{file.path}</p>
    <div className="row">Language <span>{file.language}</span></div>
    <div className="row">Lines of code <span>{file.lines}</span></div>
    {(['class', 'function'] as const).map(kind => <div className="row" key={kind}>
      {kind === 'class' ? 'Classes' : 'Functions'}
      <span>{file.symbols.filter(s => s.kind === kind).map(s => s.name).join(', ') || '—'}</span>
    </div>)}
    <div className="row">Imports <span>{file.imports.join(', ')}</span></div>
    <button className="action primary" onClick={enterWorld}><Play fill="currentColor"/>Resume<i/></button>
  </section>
}
