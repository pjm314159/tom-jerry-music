import { useEffect, useRef } from 'react'
import { fmtTime } from '../lib/format'
import type { PlayerApi } from '../lib/use-player'
import { Cover } from './Cover'
import { Equalizer } from './Equalizer'
import { IconX } from './Icons'

interface QueueDrawerProps {
  player: PlayerApi
}

const MAX_RENDER = 300

export function QueueDrawer({ player }: QueueDrawerProps) {
  const { queueOpen, setQueueOpen, queue, queueLabel, current, playing, playIndex } = player
  const activeRef = useRef<HTMLButtonElement | null>(null)

  useEffect(() => {
    if (!queueOpen) return
    const timer = window.setTimeout(() => {
      activeRef.current?.scrollIntoView({ block: 'center' })
    }, 80)
    return () => window.clearTimeout(timer)
  }, [queueOpen])

  if (!queueOpen) return null

  const total = queue.length
  const curIdx = current ? queue.findIndex((t) => t.id === current.id) : -1
  let start = 0
  let end = total
  if (total > MAX_RENDER) {
    const center = curIdx < 0 ? 0 : curIdx
    start = Math.max(0, center - 60)
    end = Math.min(total, start + MAX_RENDER)
    start = Math.max(0, end - MAX_RENDER)
  }
  const visible = queue.slice(start, end)

  return (
    <div className="queue-layer">
      <div className="queue-backdrop" onClick={() => setQueueOpen(false)} />
      <aside className="queue-drawer" aria-label="播放队列">
        <header>
          <div>
            <p className="eyebrow">接下来播放</p>
            <h2>
              播放队列 <span>{total}</span>
            </h2>
            <p className="queue-sub">{queueLabel}</p>
          </div>
          <button className="icon-btn" onClick={() => setQueueOpen(false)} aria-label="关闭队列">
            <IconX size={16} />
          </button>
        </header>

        {total === 0 ? (
          <div className="queue-empty">
            还没有播放队列
            <br />
            从曲库中播放任意一首即可加入
          </div>
        ) : (
          <ol className="queue-list">
            {start > 0 && <li className="queue-more">前 {start} 条已折叠</li>}
            {visible.map((t, i) => {
              const index = start + i
              const active = current?.id === t.id
              return (
                <li key={`${t.id}-${index}`}>
                  <button
                    ref={active ? activeRef : undefined}
                    className={`queue-item ${active ? 'on' : ''}`}
                    onClick={() => playIndex(index)}
                  >
                    <span className="queue-idx">
                      {active && playing ? <Equalizer /> : String(index + 1).padStart(2, '0')}
                    </span>
                    <Cover track={t} size={32} />
                    <span className="queue-main">
                      <b>{t.name}</b>
                      <em>
                        {t.source_file} · {fmtTime(t.duration)}
                      </em>
                    </span>
                  </button>
                </li>
              )
            })}
            {end < total && <li className="queue-more">后面还有 {total - end} 条未展示</li>}
          </ol>
        )}
      </aside>
    </div>
  )
}
