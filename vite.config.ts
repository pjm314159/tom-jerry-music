import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// 构建时注入的常量：
//   base   —— GitHub Pages 项目站点为 /<仓库名>/（CI 通过 VITE_BASE 传入）
//   __AUDIO_BASE__ —— 音频在 Cloudflare R2 的公网根地址（R2_PUBLIC_BASE_URL + R2_KEY_PREFIX，可为空，回退本地 /audio/）
/**
 * R2_PUBLIC_BASE_URL 填桶的公开根地址（如 https://pub-xxx.r2.dev/）即可，
 * 这里自动拼接对象前缀（R2_KEY_PREFIX，如 audio），得到 https://pub-xxx.r2.dev/audio/。
 * 若填写时已经带了 /audio/，不会重复拼接。
 */
function resolveAudioBase(rawBase: string, rawPrefix: string): string {
  const base = rawBase.trim().replace(/\/+$/, '')
  if (!base) return ''
  const prefix = rawPrefix.trim().replace(/^\/+|\/+$/g, '')
  if (!prefix || base.endsWith(`/${prefix}`)) return `${base}/`
  return `${base}/${prefix}/`
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const rawAudioBase = (process.env.R2_PUBLIC_BASE_URL ?? env.R2_PUBLIC_BASE_URL ?? '').trim()
  const keyPrefix = (process.env.R2_KEY_PREFIX ?? env.R2_KEY_PREFIX ?? 'audio').trim()
  const audioBase = resolveAudioBase(rawAudioBase, keyPrefix)
  const rawBase = (process.env.VITE_BASE ?? env.VITE_BASE ?? '/').trim() || '/'
  const base = rawBase.endsWith('/') ? rawBase : `${rawBase}/`

  return {
    base,
    define: {
      __AUDIO_BASE__: JSON.stringify(audioBase),
    },
    plugins: [react()],
    server: {
      host: '127.0.0.1',
      port: 5173,
    },
    preview: {
      host: '127.0.0.1',
      port: 4173,
    },
  }
})
