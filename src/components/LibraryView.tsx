import { fmtTime } from '../lib/format'
import type { Track } from '../types'
import { Cover } from './Cover'
import { Equalizer } from './Equalizer'
import { IconPlay } from './Icons'

interface LibraryViewProps {
  items: Track[]
  currentId: string | null
  playing: boolean
  onPlay: (track: Track) => void
}

/** 音效 / 语音列表（分页由父级控制） */
export function LibraryView({ items, currentId, playing, onPlay }: LibraryViewProps) {
  return (
    <div className="card-grid">
      {items.map((t) => {
        const active = currentId === t.id
        return (
          <button
            key={t.id}
            className={`sfx-card ${active ? 'on' : ''}`}
            onClick={() => onPlay(t)}
            data-track-id={t.id}
          >
            <Cover track={t} size={38} />
            <span className="sfx-card-main">
              <b>{t.name}</b>
              <em>
                {t.source_file.replace(/\.fsb$/i, '')} · {fmtTime(t.duration)}
              </em>
            </span>
            <span className="sfx-card-ico">
              {active && playing ? <Equalizer /> : <IconPlay size={13} />}
            </span>
          </button>
        )
      })}
    </div>
  )
}
