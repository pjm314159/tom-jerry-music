export async function downloadTrack(url: string, filename: string): Promise<void> {
  try {
    const res = await fetch(url)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const blob = await res.blob()
    const href = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = href
    a.download = filename
    document.body.appendChild(a)
    a.click()
    a.remove()
    window.setTimeout(() => URL.revokeObjectURL(href), 10_000)
  } catch {
    // 跨域未配置 CORS 时退化为新标签页打开音频
    window.open(url, '_blank', 'noopener,noreferrer')
  }
}

export function downloadName(trackId: string): string {
  return `${trackId}.mp3`
}
