import { fmtDuration } from '../lib/format'
import type { BgmGroupMeta } from '../lib/library'
import type { Track } from '../types'
import { IconPlay } from './Icons'
import { TrackRow } from './TrackRow'

interface BgmViewProps {
  groups: BgmGroupMeta[]
  items: Track[]
  groupFilter: string
  currentId: string | null
  playing: boolean
  onPlay: (track: Track) => void
  onPlaySection: (groupKey: string) => void
}

export function BgmView({
  groups,
  items,
  groupFilter,
  currentId,
  playing,
  onPlay,
  onPlaySection,
}: BgmViewProps) {
  const sections =
    groupFilter === 'all'
      ? groups
          .map((g) => ({ meta: g, items: items.filter((t) => t.group === g.key) }))
          .filter((s) => s.items.length > 0)
      : [
          {
            meta:
              groups.find((g) => g.key === groupFilter) ?? {
                key: groupFilter,
                label: groupFilter,
                desc: '',
              },
            items,
          },
        ]

  return (
    <>
      {sections.map(({ meta, items: list }) => {
        const dur = list.reduce((sum, t) => sum + t.duration, 0)
        return (
          <section key={meta.key} className="bgm-section">
            <header className="section-head">
              <div className="section-head-text">
                <h2 className="section-title">{meta.label}</h2>
                {meta.desc && <p className="section-desc">{meta.desc}</p>}
              </div>
              <span className="section-sub">
                {list.length} 段 · {fmtDuration(dur)}
              </span>
              <button className="section-play" onClick={() => onPlaySection(meta.key)}>
                <IconPlay size={11} /> 播放
              </button>
            </header>
            <div className="track-list">
              {list.map((t, i) => (
                <TrackRow
                  key={t.id}
                  track={t}
                  index={i + 1}
                  active={currentId === t.id}
                  playing={playing}
                  onPlay={onPlay}
                />
              ))}
            </div>
          </section>
        )
      })}
    </>
  )
}
