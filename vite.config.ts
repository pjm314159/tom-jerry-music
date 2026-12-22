import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// 构建时注入的常量：
//   base   —— GitHub Pages 项目站点为 /<仓库名>/（CI 通过 VITE_BASE 传入）
//   __AUDIO_BASE__ —— 音频在 Cloudflare R2 的公网根地址（R2_PUBLIC_BASE_URL，可为空，回退本地 /audio/）
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const audioBase = (process.env.R2_PUBLIC_BASE_URL ?? env.R2_PUBLIC_BASE_URL ?? '').trim()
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
