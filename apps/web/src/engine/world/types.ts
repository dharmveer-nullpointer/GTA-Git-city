export interface CodeSymbol {
  kind: 'class' | 'function'
  name: string
}

export interface SourceFile {
  id: string
  path: string
  name: string
  language: string
  lines: number
  symbols: CodeSymbol[]
  imports: string[]
}

export interface RepositorySnapshot {
  name: string
  branch: string
  files: SourceFile[]
}

export interface District {
  id: string
  name: string
  color: string
}

export interface Building {
  id: string
  sourceFileId: string
  district: District
  name: string
  x: number
  z: number
  width: number
  depth: number
  height: number
  style: number
  tiers: { y: number, width: number, depth: number, height: number }[]
}

export interface World {
  seed: number
  buildings: Building[]
  districts: District[]
  streets: number[]
  streetlights: { x: number, z: number, yaw: number, color: string }[]
  blockSize: number
  edge: number
  spawn: { x: number, z: number, yaw: number }
}
