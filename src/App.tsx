import { useEffect, useMemo, useRef, useState } from 'react'
import { BgmView } from './components/BgmView'
import { EmptyState } from './components/EmptyState'
import { Hero } from './components/Hero'
import { IconGithub, IconLogo, IconSearch, IconX } from './components/Icons'
import { LibraryView } from './components/LibraryView'
import { Pager } from './components/Pager'
import { PlayerBar } from './components/PlayerBar'
import { QueueDrawer } from './components/QueueDrawer'
import { Sidebar } from './components/Sidebar'
import { MANIFEST_URL, R2_ENABLED } from './lib/audio'
import { fmtDuration, fmtSize } from './lib/format'
import {
  bgmGroupMeta,
  CAT_META,
  CAT_ORDER,
  PAGE_SIZE,
  SFX_GROUPS,
  sfxGroupOf,
  voCharacterOf,
  type BgmGroupMeta,
} from './lib/library'
import { usePlayer } from './lib/use-player'
import type { Cat, Manifest, Track } from './types'

const EMPTY_TRACKS: Track[] = []
const REPO_URL = 'https://github.com/pjm314159/tom-jerry-music'

export default function App() {
  const [manifest, setManifest] = useState<Manifest | null>(null)
  const [loadErr, setLoadErr] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  const [cat, setCat] = useState<Cat>('bgm')
  const [group, setGroup] = useState('all')
  const [sfxGroup, setSfxGroup] = useState('all')
  const [voChar, setVoChar] = useState('all')
  const [legacyOnly, setLegacyOnly] = useState(false)
  const [q, setQ] = useState('')
  const [page, setPage] = useState(1)

  const player = usePlayer()
  const contentRef = useRef<HTMLElement | null>(null)
  const searchRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    let alive = true
    fetch(MANIFEST_URL, { cache: 'no-store' })
      .then((res) => {
        if (!res.ok) throw new Error(`manifest.json HTTP ${res.status}`)
        return res.json() as Promise<Manifest>
      })
      .then((data) => {
        if (alive) setManifest(data)
      })
      .catch((err: unknown) => {
        if (alive) setLoadErr(err instanceof Error ? err.message : String(err))
      })
    return () => {
      alive = false
    }
  }, [reloadKey])

  const tracks = manifest?.tracks ?? EMPTY_TRACKS

  const groups = useMemo<BgmGroupMeta[]>(() => {
    const fromManifest = manifest?.groups ?? []
    if (fromManifest.length === 0) {
      return ['ui', 'pursue', 'battle', 'others'].map((k) => bgmGroupMeta(k, k))
    }
    return fromManifest.map((g) => bgmGroupMeta(g.key, g.label))
  }, [manifest])

  const groupLabels = useMemo(() => {
    const map: Record<string, string> = {}
    for (const g of groups) map[g.key] = g.label
    return map
  }, [groups])

  const bgmGroupCounts = useMemo(() => {
    const counts: Record<string, number> = {}
    for (const t of tracks) {
      if (t.cat === 'bgm') counts[t.group] = (counts[t.group] ?? 0) + 1
    }
    return counts
  }, [tracks])

  const sfxFacets = useMemo(() => {
    const counts: Record<string, number> = {}
    for (const t of tracks) {
      if (t.cat !== 'sfx') continue
      const key = sfxGroupOf(t.source_file)
      counts[key] = (counts[key] ?? 0) + 1
    }
    return SFX_GROUPS.map((g) => ({ ...g, count: counts[g.key] ?? 0 })).filter((g) => g.count > 0)
  }, [tracks])

  const voFacets = useMemo(() => {
    const counts = new Map<string, number>()
    for (const t of tracks) {
      if (t.cat !== 'vo') continue
      const key = voCharacterOf(t.source_file)
      counts.set(key, (counts.get(key) ?? 0) + 1)
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
  }, [tracks])

  const filtered = useMemo(() => {
    const kw = q.trim().toLowerCase()
    return tracks.filter((t) => {
      if (t.cat !== cat) return false
      if (cat === 'bgm') {
        if (group !== 'all' && t.group !== group) return false
        if (legacyOnly && !t.legacy) return false
      } else if (cat === 'sfx') {
        if (sfxGroup !== 'all' && sfxGroupOf(t.source_file) !== sfxGroup) return false
      } else if (voChar !== 'all' && voCharacterOf(t.source_file) !== voChar) {
        return false
      }
      if (kw) {
        const hay =
          `${t.name} ${t.stream} ${t.source_file}${t.legacy ? ' legacy s7' : ''}`.toLowerCase()
        if (!hay.includes(kw)) return false
      }
      return true
    })
  }, [tracks, cat, group, legacyOnly, sfxGroup, voChar, q])

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, pageCount)
  const paged = useMemo(
    () =>
      cat === 'bgm' ? filtered : filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [cat, filtered, safePage],
  )

  const catStats = useMemo(() => {
    let count = 0
    let duration = 0
    let size = 0
    for (const t of tracks) {
      if (t.cat !== cat) continue
      count += 1
      duration += t.duration
      size += t.size
    }
    return { count, duration, size }
  }, [tracks, cat])

  const stats = manifest?.stats ?? null
  const legacyCount = stats?.bgmLegacy ?? 0

  const scrollTop = () => {
    contentRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const retryLoad = () => {
    setLoadErr('')
    setReloadKey((k) => k + 1)
  }

  const pickCat = (next: Cat) => {
    setCat(next)
    setQ('')
    setPage(1)
    scrollTop()
  }

  const pickGroup = (key: string) => {
    setCat('bgm')
    setGroup(key)
    setPage(1)
    scrollTop()
  }

  const resetFilters = () => {
    setQ('')
    setGroup('all')
    setSfxGroup('all')
    setVoChar('all')
    setLegacyOnly(false)
    setPage(1)
  }

  const queueLabelForCurrent = () => {
    if (cat === 'bgm') {
      return group === 'all'
        ? '背景音乐 · 全部曲目'
        : `背景音乐 · ${groupLabels[group] ?? group}`
    }
    if (cat === 'sfx') {
      const label = SFX_GROUPS.find((g) => g.key === sfxGroup)?.label
      return `音效 · ${sfxGroup === 'all' ? '全部' : (label ?? sfxGroup)}`
    }
    return `语音 · ${voChar === 'all' ? '全部角色' : voChar}`
  }

  const handlePlay = (track: Track) => {
    player.playTrack(track, filtered, queueLabelForCurrent())
  }

  const handlePlayAll = () => {
    if (filtered.length === 0) return
    player.playTrack(filtered[0], filtered, queueLabelForCurrent(), { restart: true })
  }

  const handleRandom = () => {
    if (filtered.length === 0) return
    const pick = filtered[Math.floor(Math.random() * filtered.length)]
    player.playTrack(pick, filtered, queueLabelForCurrent(), { restart: true })
  }

  const handlePlaySection = (groupKey: string) => {
    const items = filtered.filter((t) => t.group === groupKey)
    if (items.length === 0) return
    player.playTrack(items[0], items, `背景音乐 · ${groupLabels[groupKey] ?? groupKey}`, {
      restart: true,
    })
  }

  const changePage = (next: number) => {
    setPage(next)
    scrollTop()
  }

  const { toggle, seek, curTime, setQueueOpen } = player
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setQueueOpen(false)
        return
      }
      const target = e.target as HTMLElement | null
      if (target?.closest('input, textarea, select, button, a, [contenteditable="true"]')) return
      if (e.code === 'Space') {
        e.preventDefault()
        toggle()
      } else if (e.code === 'ArrowRight') {
        e.preventDefault()
        seek(curTime + 5)
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault()
        seek(curTime - 5)
      } else if (e.key === '/') {
        e.preventDefault()
        searchRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [toggle, seek, curTime, setQueueOpen])

  const searchPlaceholder =
    cat === 'bgm'
      ? '搜索曲名或文件名'
      : cat === 'sfx'
        ? '搜索音效名或来源文件'
        : '搜索语音名或角色'

  return (
    <div className="app">
      <header className="topbar">
        <a className="brand" href="./" aria-label="音乐资料库">
          <span className="brand-mark">
            <IconLogo size={22} />
          </span>
          <span className="brand-name">音乐资料库</span>
          <span className="brand-sub">TOM &amp; JERRY</span>
        </a>
        <div className="topbar-right">
          <a
            className="gh-link"
            href={REPO_URL}
            target="_blank"
            rel="noreferrer"
            title="GitHub 仓库"
          >
            <IconGithub size={15} />
            <span>GitHub</span>
          </a>
        </div>
      </header>

      {!manifest ? (
        <div className="boot">
          {loadErr ? (
            <div className="boot-inner">
              <h1>无法加载音频清单</h1>
              <p>{loadErr}</p>
              <button className="btn-primary" onClick={retryLoad}>
                重新加载
              </button>
            </div>
          ) : (
            <div className="boot-inner">
              <div className="boot-spinner" />
              <p>正在载入音乐资料库…</p>
            </div>
          )}
        </div>
      ) : (
        <>
          <div className="shell">
            <Sidebar
              cat={cat}
              group={group}
              stats={stats}
              groups={groups}
              bgmGroupCounts={bgmGroupCounts}
              totalDurationText={fmtDuration(stats?.duration ?? 0)}
              totalSizeText={fmtSize(stats?.size ?? 0)}
              onPickCat={pickCat}
              onPickGroup={pickGroup}
            />

            <main className="content" ref={contentRef}>
              <div className="container">
                <div className="mobile-nav">
                  <div className="segmented" role="tablist" aria-label="音乐分类">
                    {CAT_ORDER.map((key) => (
                      <button
                        key={key}
                        role="tab"
                        aria-selected={cat === key}
                        className={`seg-btn ${cat === key ? 'on' : ''}`}
                        onClick={() => pickCat(key)}
                      >
                        {CAT_META[key].label}
                        <em>{stats?.[key] ?? 0}</em>
                      </button>
                    ))}
                  </div>
                </div>

                <Hero
                  cat={cat}
                  count={catStats.count}
                  durationText={fmtDuration(catStats.duration)}
                  sizeText={fmtSize(catStats.size)}
                  disabled={filtered.length === 0}
                  onPlayAll={handlePlayAll}
                  onRandom={handleRandom}
                />

                <section className="filters">
                  <div className="filters-main">
                    <div className="search-box">
                      <IconSearch size={15} />
                      <input
                        ref={searchRef}
                        className="search-input"
                        type="search"
                        value={q}
                        onChange={(e) => {
                          setQ(e.target.value)
                          setPage(1)
                        }}
                        placeholder={searchPlaceholder}
                        aria-label="搜索曲目"
                      />
                      {q && (
                        <button
                          className="search-clear"
                          onClick={() => {
                            setQ('')
                            setPage(1)
                          }}
                          aria-label="清空搜索"
                        >
                          <IconX size={11} />
                        </button>
                      )}
                    </div>

                    {cat === 'vo' && (
                      <select
                        className="select"
                        value={voChar}
                        onChange={(e) => {
                          setVoChar(e.target.value)
                          setPage(1)
                        }}
                        aria-label="按角色筛选"
                      >
                        <option value="all">全部角色（{stats?.vo ?? 0}）</option>
                        {voFacets.map(([name, count]) => (
                          <option key={name} value={name}>
                            {name}（{count}）
                          </option>
                        ))}
                      </select>
                    )}

                    <span className="count-label">{filtered.length} 条</span>
                  </div>

                  {cat === 'bgm' && (
                    <div className="filters-sub">
                      <div className="chips">
                        <button
                          className={`chip ${group === 'all' ? 'on' : ''}`}
                          onClick={() => {
                            setGroup('all')
                            setPage(1)
                          }}
                        >
                          全部
                        </button>
                        {groups.map((g) => (
                          <button
                            key={g.key}
                            className={`chip ${group === g.key ? 'on' : ''}`}
                            onClick={() => {
                              setGroup(g.key)
                              setPage(1)
                            }}
                          >
                            {g.label}
                          </button>
                        ))}
                      </div>
                      <label className="switch">
                        <input
                          type="checkbox"
                          checked={legacyOnly}
                          onChange={(e) => {
                            setLegacyOnly(e.target.checked)
                            setPage(1)
                          }}
                        />
                        <span className="switch-track" aria-hidden="true" />
                        <span>仅看旧版 S7 补全（{legacyCount}）</span>
                      </label>
                    </div>
                  )}

                  {cat === 'sfx' && (
                    <div className="filters-sub">
                      <div className="chips">
                        <button
                          className={`chip ${sfxGroup === 'all' ? 'on' : ''}`}
                          onClick={() => {
                            setSfxGroup('all')
                            setPage(1)
                          }}
                        >
                          全部
                        </button>
                        {sfxFacets.map((g) => (
                          <button
                            key={g.key}
                            className={`chip ${sfxGroup === g.key ? 'on' : ''}`}
                            onClick={() => {
                              setSfxGroup(g.key)
                              setPage(1)
                            }}
                          >
                            {g.label}
                            <span className="n">{g.count}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </section>

                {filtered.length === 0 ? (
                  <EmptyState
                    title="没有找到匹配的资源"
                    hint="换个关键词，或者清空当前筛选条件再试试。"
                    actionLabel="清空筛选"
                    onAction={resetFilters}
                  />
                ) : cat === 'bgm' ? (
                  <BgmView
                    groups={groups}
                    items={filtered}
                    groupFilter={group}
                    currentId={player.current?.id ?? null}
                    playing={player.playing}
                    onPlay={handlePlay}
                    onPlaySection={handlePlaySection}
                  />
                ) : (
                  <>
                    <LibraryView
                      items={paged}
                      currentId={player.current?.id ?? null}
                      playing={player.playing}
                      onPlay={handlePlay}
                    />
                    <Pager
                      page={safePage}
                      pageCount={pageCount}
                      total={filtered.length}
                      pageSize={PAGE_SIZE}
                      onChange={changePage}
                    />
                  </>
                )}

                <footer className="page-foot">
                  <span>
                    数据来源：APK 资源 + S7 旧版补全（FSB5 → MP3） ·{' '}
                    {R2_ENABLED ? '音频由 Cloudflare R2 分发' : '音频来自本地资源目录'}
                  </span>
                  <span className="kbd-hints">
                    <kbd>Space</kbd> 播放 / 暂停 <kbd>←</kbd>
                    <kbd>→</kbd> 快进 5 秒 <kbd>/</kbd> 搜索
                  </span>
                </footer>
              </div>
            </main>
          </div>

          <PlayerBar player={player} />
          <QueueDrawer player={player} />
        </>
      )}
    </div>
  )
}
