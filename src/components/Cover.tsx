import type { Track } from '../types'
import { IconMic, IconMusic, IconWave } from './Icons'

interface CoverProps {
  track: Track
  size?: number
  className?: string
}

const TINT: Record<Track['cat'], string> = {
  bgm: 'rgba(250, 45, 72, 0.22)',
  sfx: 'rgba(255, 255, 255, 0.09)',
  vo: 'rgba(120, 200, 255, 0.12)',
}

/** 无图片依赖的极简封面：中性深灰 + 分类微弱色调 */
export function Cover({ track, size = 44, className = '' }: CoverProps) {
  const iconSize = Math.round(size * 0.44)
  const icon =
    track.cat === 'bgm' ? (
      <IconMusic size={iconSize} />
    ) : track.cat === 'sfx' ? (
      <IconWave size={iconSize} />
    ) : (
      <IconMic size={iconSize} />
    )

  return (
    <span
      className={`cover ${className}`}
      style={{
        width: size,
        height: size,
        borderRadius: Math.round(size * 0.24),
        background: `linear-gradient(150deg, ${TINT[track.cat]}, rgba(255, 255, 255, 0.03) 58%), #232325`,
      }}
    >
      {icon}
    </span>
  )
}
