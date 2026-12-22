import { CAT_META } from '../lib/library'
import type { Cat } from '../types'
import { IconMic, IconMusic, IconPlay, IconShuffle, IconWave } from './Icons'

interface HeroProps {
  cat: Cat
  count: number
  durationText: string
  sizeText: string
  disabled: boolean
  onPlayAll: () => void
  onRandom: () => void
}

export function Hero({
  cat,
  count,
  durationText,
  sizeText,
  disabled,
  onPlayAll,
  onRandom,
}: HeroProps) {
  const meta = CAT_META[cat]
  const glyph =
    cat === 'bgm' ? (
      <IconMusic size={46} />
    ) : cat === 'sfx' ? (
      <IconWave size={46} />
    ) : (
      <IconMic size={46} />
    )

  return (
    <section className="hero">
      <div className="hero-copy">
        <p className="hero-eyebrow">
          {meta.kicker} · {meta.short}
        </p>
        <h1>{meta.label}</h1>
        <p className="hero-desc">{meta.desc}</p>
        <p className="hero-meta">
          {count} 首 · {durationText} · 约 {sizeText}
        </p>
        <div className="hero-actions">
          <button className="btn-primary" onClick={onPlayAll} disabled={disabled}>
            <IconPlay size={14} /> 播放全部
          </button>
          <button className="btn-secondary" onClick={onRandom} disabled={disabled}>
            <IconShuffle size={14} /> 随机播放
          </button>
        </div>
      </div>
      <div className="hero-cover" aria-hidden="true">
        <span className="hero-cover-glyph">{glyph}</span>
        <span className="hero-cover-label">TOM &amp; JERRY · S30</span>
      </div>
    </section>
  )
}
