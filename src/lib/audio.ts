import type { Track } from '../types'

/**
 * 音频根地址：
 * - 配置了 R2_PUBLIC_BASE_URL（构建时注入）时，音频从 Cloudflare R2 读取；
 * - 否则回退到站点同源的 /audio/（本地开发时由 public/audio 提供）。
 * manifest.json 始终从站点同源读取，保证列表能先渲染出来。
 */
const SITE_BASE = import.meta.env.BASE_URL || '/'

function withTrailingSlash(s: string): string {
  return s.endsWith('/') ? s : `${s}/`
}

const R2_BASE = (typeof __AUDIO_BASE__ === 'string' ? __AUDIO_BASE__ : '').trim()

export const AUDIO_BASE = R2_BASE ? withTrailingSlash(R2_BASE) : `${SITE_BASE}audio/`
export const R2_ENABLED = Boolean(R2_BASE)
export const MANIFEST_URL = `${SITE_BASE}audio/manifest.json`

export function audioUrl(track: Track): string {
  return `${AUDIO_BASE}${track.file}`
}
