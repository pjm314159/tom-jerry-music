import { audioUrl } from '../lib/audio'
import { downloadName, downloadTrack } from '../lib/download'
import { fmtTime } from '../lib/format'
import type { Track } from '../types'
import { Equalizer } from './Equalizer'
import { IconDownload, IconPlay } from './Icons'

interface TrackRowProps {
  track: Track
  index: number
  active: boolean
  playing: boolean
  onPlay: (track: Track) => void
}

export function TrackRow({ track, index, active, playing, onPlay }: TrackRowProps) {
  const showEq = active && playing
  return (
    <div
      className={`track-row ${active ? 'on' : ''}`}
      onClick={() => onPlay(track)}
      data-track-id={track.id}
    >
      <button
        className="row-play"
        onClick={(e) => {
          e.stopPropagation()
          onPlay(track)
        }}
        aria-label={showEq ? `暂停 ${track.name}` : `播放 ${track.name}`}
      >
        {showEq ? <Equalizer /> : <IconPlay size={14} />}
      </button>
      <span className="row-idx">{String(index).padStart(2, '0')}</span>
      <div className="row-main">
        <b>{track.name}</b>
        <span>
          {track.source_file}
          {track.source_streams > 1
            ? ` · 第 ${track.source_stream}/${track.source_streams} 段`
            : ''}
          {' · '}
          {track.sample_rate} Hz · {track.channels === 1 ? '单声道' : '立体声'}
        </span>
      </div>
      <span className="row-badges">
        {track.legacy && <span className="badge">S7 补全</span>}
        {track.source_streams > 1 && <span className="badge">多段</span>}
      </span>
      <span className="row-dur">{fmtTime(track.duration)}</span>
      <button
        className="row-dl"
        title="下载 MP3"
        onClick={(e) => {
          e.stopPropagation()
          void downloadTrack(audioUrl(track), downloadName(track.id))
        }}
      >
        <IconDownload size={15} />
      </button>
    </div>
  )
}
