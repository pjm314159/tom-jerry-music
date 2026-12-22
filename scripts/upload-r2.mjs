#!/usr/bin/env node
/**
 * 把 public/audio/** 上传到 Cloudflare R2。
 *
 * 用法：
 *   1. cp .env.example .env，填写 R2 配置（至少 R2_ACCOUNT_ID / R2_ACCESS_KEY_ID / R2_SECRET_ACCESS_KEY / R2_BUCKET）
 *   2. pnpm upload:r2            # 跳过远端已存在且大小一致的文件
 *      pnpm upload:r2 --force    # 强制全部重传
 *      pnpm upload:r2 --dry-run  # 只打印将上传的文件，不实际请求
 *
 * 依赖：aws4fetch（S3 兼容的 SigV4 签名，R2 官方支持）。
 */
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, extname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { AwsClient } from 'aws4fetch'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const AUDIO_DIR = join(ROOT, 'public', 'audio')
const CONCURRENCY = 8

const MIME = {
  '.mp3': 'audio/mpeg',
  '.json': 'application/json; charset=utf-8',
}

const CACHE_CONTROL = {
  '.mp3': 'public, max-age=2592000',
  '.json': 'public, max-age=0, must-revalidate',
}

function loadEnvFile(file) {
  let text
  try {
    text = readFileSync(file, 'utf8')
  } catch {
    return
  }
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim()
    if (!line || line.startsWith('#')) continue
    const eq = line.indexOf('=')
    if (eq < 1) continue
    const key = line.slice(0, eq).trim()
    let value = line.slice(eq + 1).trim()
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1)
    }
    if (process.env[key] === undefined) process.env[key] = value
  }
}

loadEnvFile(join(ROOT, '.env'))

const args = new Set(process.argv.slice(2))
const FORCE = args.has('--force')
const DRY_RUN = args.has('--dry-run')

const accountId = (process.env.R2_ACCOUNT_ID ?? '').trim()
const accessKeyId = (process.env.R2_ACCESS_KEY_ID ?? '').trim()
const secretAccessKey = (process.env.R2_SECRET_ACCESS_KEY ?? '').trim()
const bucket = (process.env.R2_BUCKET ?? '').trim()
const keyPrefix = (process.env.R2_KEY_PREFIX ?? 'audio')
  .trim()
  .replace(/^\/+|\/+$/g, '')
const publicBase = (process.env.R2_PUBLIC_BASE_URL ?? '').trim()

function fail(message) {
  console.error(`\n✖ ${message}\n`)
  process.exit(1)
}

if (!accountId || !accessKeyId || !secretAccessKey || !bucket) {
  fail(
    '缺少 R2 配置。请先复制 .env.example 为 .env，并填写 R2_ACCOUNT_ID / R2_ACCESS_KEY_ID / R2_SECRET_ACCESS_KEY / R2_BUCKET。',
  )
}

if (!/^[a-f0-9]{32}$/i.test(accountId)) {
  console.warn('⚠ R2_ACCOUNT_ID 通常为 32 位十六进制字符串，请确认是否填写正确。')
}

if (!publicBase) {
  console.warn(
    '⚠ 尚未填写 R2_PUBLIC_BASE_URL：上传会照常进行，但前端需要该值（本地 .env 与 GitHub 仓库变量）才能从 R2 加载音频，详见 README。',
  )
}

/** 桶公开根地址 + 对象前缀 → 实际音频根地址（与 vite.config.ts 的拼接规则一致） */
function effectivePublicBase() {
  const base = publicBase.replace(/\/+$/, '')
  if (!base) return ''
  if (!keyPrefix || base.endsWith(`/${keyPrefix}`)) return `${base}/`
  return `${base}/${keyPrefix}/`
}

const endpoint = `https://${accountId}.r2.cloudflarestorage.com`
const client = new AwsClient({
  accessKeyId,
  secretAccessKey,
  service: 's3',
  region: 'auto',
})

function encodeKey(key) {
  return key
    .split('/')
    .map((seg) => encodeURIComponent(seg))
    .join('/')
}

function walk(dir, base = dir) {
  const out = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) out.push(...walk(full, base))
    else if (entry.isFile()) out.push({ full, rel: relative(base, full).split(sep).join('/') })
  }
  return out
}

function xmlTags(xml, tag) {
  const out = []
  const re = new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`, 'g')
  let m
  while ((m = re.exec(xml))) out.push(m[1])
  return out
}

function decodeXml(s) {
  return s
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
}

/** 列出远程已有对象，返回 key → size 映射 */
async function listRemote() {
  const map = new Map()
  let token = null
  for (;;) {
    const qs = new URLSearchParams({ 'list-type': '2', 'max-keys': '1000' })
    if (keyPrefix) qs.set('prefix', `${keyPrefix}/`)
    if (token) qs.set('continuation-token', token)
    const res = await client.fetch(`${endpoint}/${bucket}?${qs.toString()}`)
    if (!res.ok) {
      const body = await res.text().catch(() => '')
      throw new Error(`ListObjectsV2 HTTP ${res.status} ${body.slice(0, 160)}`)
    }
    const xml = await res.text()
    for (const item of xmlTags(xml, 'Contents')) {
      const key = decodeXml(xmlTags(item, 'Key')[0] ?? '')
      const size = Number(xmlTags(item, 'Size')[0] ?? 0)
      if (key) map.set(key, size)
    }
    const truncated = /<IsTruncated>true<\/IsTruncated>/i.test(xml)
    const next = xmlTags(xml, 'NextContinuationToken')[0]
    if (!truncated || !next) break
    token = decodeXml(next)
  }
  return map
}

function fmtBytes(n) {
  if (n >= 1073741824) return `${(n / 1073741824).toFixed(2)} GB`
  if (n >= 1048576) return `${(n / 1048576).toFixed(1)} MB`
  return `${Math.max(1, Math.round(n / 1024))} KB`
}

async function putObject(file, key, body) {
  const ext = extname(file).toLowerCase()
  const res = await client.fetch(`${endpoint}/${bucket}/${encodeKey(key)}`, {
    method: 'PUT',
    headers: {
      'Content-Type': MIME[ext] ?? 'application/octet-stream',
      'Cache-Control': CACHE_CONTROL[ext] ?? 'public, max-age=3600',
    },
    body,
  })
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(`HTTP ${res.status} ${text.slice(0, 160)}`)
  }
}

async function main() {
  if (!statSync(AUDIO_DIR, { throwIfNoEntry: false })?.isDirectory()) {
    fail(`找不到音频目录：${AUDIO_DIR}`)
  }

  const files = walk(AUDIO_DIR)
    .filter((f) => MIME[extname(f.rel).toLowerCase()])
    .map((f) => ({
      ...f,
      key: keyPrefix ? `${keyPrefix}/${f.rel}` : f.rel,
      size: statSync(f.full).size,
    }))
  if (files.length === 0) fail('public/audio 下没有可上传的音频或 manifest.json。')

  let remote = new Map()
  if (!DRY_RUN) {
    process.stdout.write('读取远端对象列表… ')
    try {
      remote = await listRemote()
      console.log(`已有 ${remote.size} 个对象`)
    } catch (err) {
      // 没有 List 权限时不跳过，退化为全量上传
      console.log(`跳过检查（${err.message}），将全量上传`)
    }
  } else {
    console.log('（dry-run 模式，不会发起上传请求）')
  }

  const queue = DRY_RUN || FORCE ? [...files] : files.filter((f) => remote.get(f.key) !== f.size)
  const skipped = files.length - queue.length
  const skippedBytes = files
    .filter((f) => !queue.includes(f))
    .reduce((sum, f) => sum + f.size, 0)
  const totalTasks = queue.length
  const totalBytes = queue.reduce((sum, f) => sum + f.size, 0)

  console.log(
    `共 ${files.length} 个文件 · 待上传 ${totalTasks}（${fmtBytes(totalBytes)}） · 跳过 ${skipped}（${fmtBytes(skippedBytes)}）`,
  )
  console.log(`目标：${endpoint}/${bucket}/${keyPrefix ? `${keyPrefix}/` : ''}`)

  if (DRY_RUN) {
    for (const t of queue.slice(0, 20)) console.log(`  PUT  ${t.key}  (${fmtBytes(t.size)})`)
    if (totalTasks > 20) console.log(`  … 其余 ${totalTasks - 20} 个`)
    return
  }
  if (totalTasks === 0) {
    console.log('所有文件均已是最新，无需上传。使用 --force 可强制重传。')
    return
  }

  const failures = []
  let processed = 0
  let uploaded = 0
  let uploadedBytes = 0
  const startedAt = Date.now()

  async function worker() {
    for (;;) {
      const task = queue.shift()
      if (!task) return
      try {
        await putObject(task.full, task.key, readFileSync(task.full))
        uploaded += 1
        uploadedBytes += task.size
      } catch (err) {
        failures.push({ key: task.key, message: err.message })
      }
      processed += 1
      if (processed % 50 === 0 || processed === totalTasks) {
        const pct = Math.round((processed / totalTasks) * 100)
        console.log(
          `  进度 ${processed}/${totalTasks}（${pct}%） · 成功 ${uploaded} · 失败 ${failures.length} · ${fmtBytes(uploadedBytes)}`,
        )
      }
    }
  }

  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, totalTasks) }, () => worker()))

  const seconds = ((Date.now() - startedAt) / 1000).toFixed(1)
  console.log(
    `\n完成：上传 ${uploaded} 个（${fmtBytes(uploadedBytes)}），跳过 ${skipped} 个，失败 ${failures.length} 个，耗时 ${seconds}s`,
  )
  if (failures.length > 0) {
    for (const f of failures.slice(0, 10)) console.error(`  ✖ ${f.key}: ${f.message}`)
    process.exit(1)
  }
  if (publicBase) {
    console.log(`\n请在浏览器确认可访问：${effectivePublicBase()}manifest.json`)
    console.log('并确保 GitHub 仓库变量 R2_PUBLIC_BASE_URL 与本地 .env 中的值一致。')
  }
}

main().catch((err) => {
  console.error('\n上传失败：', err)
  process.exit(1)
})
