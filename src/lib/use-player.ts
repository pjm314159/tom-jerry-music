import { useCallback, useEffect, useRef, useState } from 'react'
import type { LoopMode, Track } from '../types'
import { audioUrl } from './audio'
import { clamp } from './format'

const LS_VOLUME = 'tj-music.volume'
const LS_LOOP = 'tj-music.loop'

function readStored(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function writeStored(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    // localStorage 不可用时忽略
  }
}

function initialVolume(): number {
  const raw = readStored(LS_VOLUME)
  if (raw === null) return 0.8
  const v = Number(raw)
  return Number.isFinite(v) ? clamp(v, 0, 1) : 0.8
}

export interface PlayOptions {
  /** 即使点的是当前曲目也从头播放 */
  restart?: boolean
}

export function usePlayer() {
  const audioRef = useRef<HTMLAudioElement | null>(null)

  const [current, setCurrent] = useState<Track | null>(null)
  const [queue, setQueue] = useState<Track[]>([])
  const [queueLabel, setQueueLabel] = useState('播放队列')
  const [playing, setPlaying] = useState(false)
  const [buffering, setBuffering] = useState(false)
  const [curTime, setCurTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolumeState] = useState(initialVolume)
  const [muted, setMutedState] = useState(false)
  const [loopMode, setLoopModeState] = useState<LoopMode>(() =>
    readStored(LS_LOOP) === 'one' ? 'one' : 'list',
  )
  const [error, setError] = useState('')
  const [queueOpen, setQueueOpen] = useState(false)

  // 事件回调里需要读取最新值，统一用 ref 镜像；只在回调 / effect 中读写
  const currentRef = useRef<Track | null>(null)
  const queueRef = useRef<Track[]>([])
  const loopRef = useRef<LoopMode>(loopMode)
  const volumeRef = useRef(volume)
  const mutedRef = useRef(muted)
  const stepRef = useRef<(delta: number) => void>(() => {})

  const playFailed = useCallback((err: unknown) => {
    setBuffering(false)
    if (err instanceof DOMException && err.name === 'AbortError') return
    setPlaying(false)
    if (err instanceof DOMException && err.name === 'NotAllowedError') return
    setError('无法开始播放：请检查音频地址是否可访问')
  }, [])

  const load = useCallback(
    (track: Track, autoplay: boolean) => {
      const audio = audioRef.current
      if (!audio) return
      currentRef.current = track
      setError('')
      setCurrent(track)
      setCurTime(0)
      setDuration(track.duration || 0)
      audio.src = audioUrl(track)
      audio.volume = volumeRef.current
      audio.muted = mutedRef.current
      audio.load()
      if (autoplay) {
        setBuffering(true)
        void audio.play().catch(playFailed)
      }
    },
    [playFailed],
  )

  const resume = useCallback(() => {
    const audio = audioRef.current
    const cur = currentRef.current
    if (!audio || !cur) return
    if (!audio.src) {
      load(cur, true)
      return
    }
    setBuffering(true)
    void audio.play().catch(playFailed)
  }, [load, playFailed])

  const step = useCallback(
    (delta: number) => {
      const list = queueRef.current
      if (list.length === 0) return
      const cur = currentRef.current
      const idx = cur ? list.findIndex((t) => t.id === cur.id) : -1
      const nextIdx =
        idx < 0 ? (delta > 0 ? 0 : list.length - 1) : (idx + delta + list.length) % list.length
      load(list[nextIdx], true)
    },
    [load],
  )

  useEffect(() => {
    stepRef.current = step
  }, [step])

  // 创建唯一的 Audio 实例并绑定事件（StrictMode 下会清理后重建）
  useEffect(() => {
    const audio = new Audio()
    audio.preload = 'metadata'
    audio.volume = volumeRef.current
    audio.muted = mutedRef.current
    audioRef.current = audio

    const onPlay = () => {
      setPlaying(true)
      setError('')
    }
    const onPause = () => setPlaying(false)
    const onTimeUpdate = () => setCurTime(audio.currentTime)
    const onLoadedMetadata = () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) setDuration(audio.duration)
    }
    const onWaiting = () => setBuffering(true)
    const onCanPlay = () => setBuffering(false)
    const onEnded = () => {
      if (loopRef.current === 'one') {
        audio.currentTime = 0
        void audio.play().catch(() => setPlaying(false))
        return
      }
      stepRef.current(1)
    }
    const onError = () => {
      setBuffering(false)
      setPlaying(false)
      setError(
        audio.error?.code === 4
          ? '音频地址不可用：请确认 R2 公网地址已配置且资源已上传'
          : '音频加载失败，请稍后重试',
      )
    }

    audio.addEventListener('play', onPlay)
    audio.addEventListener('pause', onPause)
    audio.addEventListener('timeupdate', onTimeUpdate)
    audio.addEventListener('loadedmetadata', onLoadedMetadata)
    audio.addEventListener('waiting', onWaiting)
    audio.addEventListener('canplay', onCanPlay)
    audio.addEventListener('playing', onCanPlay)
    audio.addEventListener('ended', onEnded)
    audio.addEventListener('error', onError)

    return () => {
      audio.removeEventListener('play', onPlay)
      audio.removeEventListener('pause', onPause)
      audio.removeEventListener('timeupdate', onTimeUpdate)
      audio.removeEventListener('loadedmetadata', onLoadedMetadata)
      audio.removeEventListener('waiting', onWaiting)
      audio.removeEventListener('canplay', onCanPlay)
      audio.removeEventListener('playing', onCanPlay)
      audio.removeEventListener('ended', onEnded)
      audio.removeEventListener('error', onError)
      audio.pause()
      audio.removeAttribute('src')
      audio.load()
      if (audioRef.current === audio) audioRef.current = null
    }
  }, [])

  const toggle = useCallback(() => {
    const audio = audioRef.current
    const cur = currentRef.current
    if (!audio) return
    if (!cur) {
      const list = queueRef.current
      if (list.length > 0) load(list[0], true)
      return
    }
    if (audio.paused) resume()
    else audio.pause()
  }, [load, resume])

  const playTrack = useCallback(
    (track: Track, list: Track[], label: string, opts?: PlayOptions) => {
      queueRef.current = list
      setQueue(list)
      setQueueLabel(label)
      const audio = audioRef.current
      if (!audio) return
      if (!opts?.restart && currentRef.current?.id === track.id && audio.src) {
        if (audio.paused) resume()
        else audio.pause()
        return
      }
      load(track, true)
    },
    [load, resume],
  )

  const playIndex = useCallback(
    (index: number) => {
      const track = queueRef.current[index]
      if (track) load(track, true)
    },
    [load],
  )

  const seek = useCallback((time: number) => {
    const audio = audioRef.current
    if (!audio || !currentRef.current) return
    const max = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 0
    const next = clamp(time, 0, max)
    audio.currentTime = next
    setCurTime(next)
  }, [])

  const changeVolume = useCallback((v: number) => {
    const audio = audioRef.current
    const next = clamp(v, 0, 1)
    volumeRef.current = next
    mutedRef.current = false
    setVolumeState(next)
    setMutedState(false)
    writeStored(LS_VOLUME, String(next))
    if (audio) {
      audio.volume = next
      audio.muted = false
    }
  }, [])

  const toggleMuted = useCallback(() => {
    const next = !mutedRef.current
    mutedRef.current = next
    setMutedState(next)
    const audio = audioRef.current
    if (audio) audio.muted = next
  }, [])

  const toggleLoop = useCallback(() => {
    const next: LoopMode = loopRef.current === 'list' ? 'one' : 'list'
    loopRef.current = next
    setLoopModeState(next)
    writeStored(LS_LOOP, next)
  }, [])

  const dismissError = useCallback(() => setError(''), [])

  return {
    current,
    queue,
    queueLabel,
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
    playTrack,
    playIndex,
    toggle,
    prev: () => step(-1),
    next: () => step(1),
    seek,
    changeVolume,
    toggleMuted,
    toggleLoop,
    dismissError,
  }
}

export type PlayerApi = ReturnType<typeof usePlayer>
