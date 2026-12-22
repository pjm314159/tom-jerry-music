import { audioUrl } from '../lib/audio'
import { cssVars } from '../lib/css'
import { downloadName, downloadTrack } from '../lib/download'
import { fmtTime } from '../lib/format'
import { CAT_META } from '../lib/library'
import type { PlayerApi } from '../lib/use-player'
import { Cover } from './Cover'
import {
  IconDownload,
  IconLoop,
  IconMusic,
  IconNext,
  IconPause,
  IconPlay,
  IconPrev,
  IconQueue,
  IconVolume,
  IconVolumeX,
  IconX,
} from './Icons'

interface PlayerBarProps {
  player: PlayerApi
}

export function PlayerBar({ player }: PlayerBarProps) {
  const {
    current,
    queue,
    playing,
    buffering,
    curTime,
    duration,
    volume,
    muted,
    loopMode,
    error,
    queueOpen,
    setQueueOpen,
    toggle,
    prev,
    next,
    seek,
    changeVolume,
    toggleMuted,
    toggleLoop,
    dismissError,
  } = player

  const progress = duration > 0 ? Math.min(100, (curTime / duration) * 100) : 0
  const volPct = (muted ? 0 : volume) * 100
  const playDisabled = !current && queue.length === 0

  return (
    <footer className={`playerbar ${current ? 'has-track' : ''}`}>
      {error && (
        <div className="player-toast" role="alert">
          <span>{error}</span>
          <button onClick={dismissError} aria-label="关闭提示">
            <IconX size={14} />
          </button>
        </div>
      )}

      <div className={`pb-now ${playing ? 'playing' : ''}`}>
        {current ? (
          <span className="pb-cover-wrap">
            <Cover track={current} size={52} />
          </span>
        ) : (
          <span className="pb-cover-empty">
            <IconMusic size={20} />
          </span>
        )}
        <div className="pb-now-text">
          <b title={current?.name}>{current ? current.name : '未选择曲目'}</b>
          <span>
            {current
              ? `${CAT_META[current.cat].label} · ${current.source_file}${
                  current.legacy ? ' · S7 补全' : ''
                }`
              : '从曲库中选择一首开始聆听'}
          </span>
        </div>
      </div>

      <div className="pb-center">
        <div className="pb-ctrl">
          <button className="pb-btn" title="上一首" onClick={prev} disabled={queue.length === 0}>
            <IconPrev size={18} />
          </button>
          <button
            className="pb-play"
            title={playing ? '暂停（空格）' : '播放（空格）'}
            onClick={toggle}
            disabled={playDisabled}
          >
            {buffering ? (
              <span className="pb-spinner" />
            ) : playing ? (
              <IconPause size={20} />
            ) : (
              <IconPlay size={20} />
            )}
          </button>
          <button className="pb-btn" title="下一首" onClick={next} disabled={queue.length === 0}>
            <IconNext size={18} />
          </button>
        </div>
        <div className="pb-progress">
          <span className="pb-time">{fmtTime(curTime)}</span>
          <input
            className="range"
            type="range"
            min={0}
            max={Math.max(duration, 0.01)}
            step={0.1}
            value={Math.min(curTime, duration || 0)}
            disabled={!current}
            onChange={(e) => seek(Number(e.target.value))}
            style={cssVars({ '--p': `${progress}%` })}
            aria-label="播放进度"
          />
          <span className="pb-time">{fmtTime(duration)}</span>
        </div>
      </div>

      <div className="pb-right">
        <button
          className={`pb-btn pb-loop ${loopMode === 'one' ? 'on' : ''}`}
          title={loopMode === 'one' ? '单曲循环（点击切换为列表循环）' : '列表循环（点击切换为单曲循环）'}
          onClick={toggleLoop}
        >
          <IconLoop size={17} />
        </button>
        <button
          className={`pb-btn pb-queue-btn ${queueOpen ? 'on' : ''}`}
          title="播放队列"
          onClick={() => setQueueOpen(!queueOpen)}
        >
          <IconQueue size={18} />
          <span className="pb-queue-count">{queue.length}</span>
        </button>
        <button
          className="pb-btn pb-dl"
          title="下载当前 MP3"
          disabled={!current}
          onClick={() => {
            if (current) void downloadTrack(audioUrl(current), downloadName(current.id))
          }}
        >
          <IconDownload size={18} />
        </button>
        <button
          className="pb-btn pb-vol-btn"
          title={muted ? '取消静音' : '静音'}
          onClick={toggleMuted}
        >
          {muted || volume === 0 ? <IconVolumeX size={18} /> : <IconVolume size={18} />}
        </button>
        <input
          className="range pb-vol"
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={muted ? 0 : volume}
          onChange={(e) => changeVolume(Number(e.target.value))}
          style={cssVars({ '--p': `${volPct}%` })}
          aria-label="音量"
        />
      </div>
    </footer>
  )
}
