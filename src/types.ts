export type Cat = 'bgm' | 'sfx' | 'vo'

export interface Track {
  id: string
  cat: Cat
  group: string
  name: string
  stream: string
  source_file: string
  source_stream: number
  source_streams: number
  duration: number
  sample_rate: number
  channels: number
  legacy: boolean
  file: string
  size: number
}

export interface Group {
  key: string
  label: string
}

export interface Manifest {
  title: string
  generatedAt: string
  source: string
  stats: {
    total: number
    bgm: number
    bgmLegacy: number
    sfx: number
    vo: number
    duration: number
    size: number
  }
  groups: Group[]
  tracks: Track[]
}

export type LoopMode = 'list' | 'one'
