import type { BgmGroupMeta } from '../lib/library'
import { CAT_META, CAT_ORDER } from '../lib/library'
import type { Cat, Manifest } from '../types'
import { IconMic, IconMusic, IconWave } from './Icons'

interface SidebarProps {
  cat: Cat
  group: string
  stats: Manifest['stats'] | null
  groups: BgmGroupMeta[]
  bgmGroupCounts: Record<string, number>
  totalDurationText: string
  totalSizeText: string
  onPickCat: (cat: Cat) => void
  onPickGroup: (key: string) => void
}

function catIcon(key: Cat, size = 16) {
  if (key === 'bgm') return <IconMusic size={size} />
  if (key === 'sfx') return <IconWave size={size} />
  return <IconMic size={size} />
}

export function Sidebar({
  cat,
  group,
  stats,
  groups,
  bgmGroupCounts,
  totalDurationText,
  totalSizeText,
  onPickCat,
  onPickGroup,
}: SidebarProps) {
  return (
    <aside className="sidebar">
      <nav className="side-block" aria-label="音乐库">
        <p className="side-label">资料库</p>
        {CAT_ORDER.map((key) => (
          <button
            key={key}
            className={`side-item ${cat === key ? 'on' : ''}`}
            onClick={() => onPickCat(key)}
          >
            <span className="side-ico">{catIcon(key)}</span>
            <span className="side-text">{CAT_META[key].label}</span>
            <span className="side-count">{stats?.[key] ?? 0}</span>
          </button>
        ))}
      </nav>

      <nav className="side-block" aria-label="背景音乐分类">
        <p className="side-label">BGM 分类</p>
        <button
          className={`side-sub ${cat === 'bgm' && group === 'all' ? 'on' : ''}`}
          onClick={() => onPickGroup('all')}
        >
          <span>全部曲目</span>
          <span className="side-count">{stats?.bgm ?? 0}</span>
        </button>
        {groups.map((g) => (
          <button
            key={g.key}
            className={`side-sub ${cat === 'bgm' && group === g.key ? 'on' : ''}`}
            onClick={() => onPickGroup(g.key)}
          >
            <span>{g.label}</span>
            <span className="side-count">{bgmGroupCounts[g.key] ?? 0}</span>
          </button>
        ))}
      </nav>

      <div className="side-foot">
        <p>
          {stats?.total ?? 0} 个音频 · {totalDurationText}
        </p>
        <p>约 {totalSizeText} · MP3</p>
        <p>音频托管于 Cloudflare R2</p>
      </div>
    </aside>
  )
}
