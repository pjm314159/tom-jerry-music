# TOM & JERRY · 音乐资料库

猫和老鼠 S30 音频资源的独立在线播放器：Vite + React + TypeScript 构建，音频托管于 Cloudflare R2，站点部署在 GitHub Pages。

![界面预览](docs/preview.png)

## 功能

- **分类浏览**：背景音乐按使用场景分为 4 组（主界面 / UI、追击 / 对局、战斗、活动 / 其他），音效按来源前缀自动归为 10 类，语音支持按角色筛选
- **在线播放**：底部迷你播放器、播放队列抽屉、列表循环 / 单曲循环、音量记忆、进度拖动、上一首 / 下一首
- **搜索与分页**：曲名、文件名、来源文件即时搜索；音效 / 语音每页 60 条
- **下载**：单曲下载 MP3（R2 未配置 CORS 时自动退化为新标签页打开）
- **键盘快捷键**：`Space` 播放 / 暂停，`←` / `→` 快退 / 快进 5 秒，`/` 聚焦搜索，`Esc` 关闭队列
- **响应式**：桌面侧栏 + 内容区；移动端分段控件 + 单行迷你播放器（顶部细进度条）
- **零外部依赖**：字体、图标、封面均为系统字体 / 内联 SVG / CSS 生成

## 音频数据

清单文件 `public/audio/manifest.json` 随仓库提交，音频 MP3 不入库（约 296 MB），通过 R2 分发：

| 分类 | 数量 | 说明 |
| --- | --- | --- |
| `bgm` 背景音乐 | 155 | `ui` 109 / `pursue` 27 / `battle` 1 / `others` 18，其中 28 段为旧版 S7 补全 |
| `sfx` 音效 | 2063 | 来源 305 个 `.fsb`，按前缀分组 |
| `vo` 中文语音 | 1687 | 来源 227 个 `.fsb`，按角色筛选 |

合计 3905 条、约 6 小时 5 分。清单由 `tom_jerry` 仓库的 `scripts/research/export_audio_web.py` 生成（FSB5 → vgmstream → MP3）。

## 本地开发

要求：Node.js ≥ 22、pnpm。

```bash
pnpm install
pnpm dev        # http://127.0.0.1:5173/
```

本地预览音频有两种方式：

1. **回退本地目录**（不配置 R2）：把音频放到 `public/audio/`（与 `manifest.json` 同级，保留 `bgm/`、`sfx/`、`vo/` 子目录），前端自动从 `/audio/` 读取。
2. **直接使用 R2**：按下文填好 `.env` 里的 `R2_PUBLIC_BASE_URL` 后启动 / 构建，前端会从 R2 拉取音频。

> 只保留 `manifest.json` 时页面列表正常，点击播放会提示音频地址不可用——这是线上未配置 R2 时的预期表现。

其他命令：

```bash
pnpm build      # tsc -b && vite build，产物在 dist/
pnpm preview    # 本地预览 dist/
pnpm lint       # oxlint
```

## Cloudflare R2 配置

项目不包含任何密钥，复制模板后自行填写：

```bash
cp .env.example .env
```

在 Cloudflare 控制台完成以下步骤：

1. **创建存储桶**：R2 Object Storage → 创建存储桶（例如 `tom-jerry-music`）。
2. **开启公开访问**：进入存储桶 → Settings → Public access → 开启 **R2.dev subdomain**（或绑定自定义域名），复制公开地址。
   - 公开地址形如 `https://pub-xxxxxxxxxxxx.r2.dev/`。`R2_PUBLIC_BASE_URL` 直接填桶根地址即可，构建与上传脚本会自动拼接 `R2_KEY_PREFIX`（默认 `audio`，即实际音频根地址为 `https://pub-xxxxxxxxxxxx.r2.dev/audio/`）；如果填写时已经带了 `/audio/`，不会重复拼接。
3. **创建 API 令牌**：R2 → Manage R2 API Tokens → 创建令牌，权限选择「对象读和写」，范围限定到上面的桶，记下 Access Key ID / Secret Access Key。
4. **填写 `.env`**：

   ```dotenv
   R2_ACCOUNT_ID=你的账户ID
   R2_ACCESS_KEY_ID=...
   R2_SECRET_ACCESS_KEY=...
   R2_BUCKET=tom-jerry-music
   R2_KEY_PREFIX=audio
   R2_PUBLIC_BASE_URL=https://pub-xxxxxxxxxxxx.r2.dev/
   ```

5. **上传音频**：

   ```bash
   pnpm upload:r2 --dry-run   # 先看将上传哪些文件
   pnpm upload:r2             # 上传（跳过远端已存在且大小一致的文件）
   pnpm upload:r2 --force     # 强制全部重传
   ```

   脚本会并发上传 `public/audio/**` 到 `<R2_KEY_PREFIX>/**`，MP3 带 30 天缓存头，`manifest.json` 不缓存。例如前缀为 `audio` 时，确认 `https://pub-xxxxxxxxxxxx.r2.dev/audio/manifest.json` 能在浏览器访问。

6. **可选：配置 CORS**（下载按钮的 fetch blob 需要；不配置也能播放，下载会退化为新标签页打开）。在 R2 桶 → Settings → CORS Policy 填入：

   ```json
   [
     {
       "AllowedOrigins": ["https://pjm314159.github.io", "http://127.0.0.1:5173"],
       "AllowedMethods": ["GET", "HEAD"],
       "AllowedHeaders": ["*"],
       "ExposeHeaders": ["Content-Length", "Content-Range"],
       "MaxAgeSeconds": 86400
     }
   ]
   ```

## 部署到 GitHub Pages

仓库地址：<https://github.com/pjm314159/tom-jerry-music>  
线上地址：<https://pjm314159.github.io/tom-jerry-music/>

部署由 `.github/workflows/deploy.yml` 完成：推送到 `main`（或手动运行 workflow）时，使用 pnpm 构建并把 `dist/` 发布到 GitHub Pages。

首次部署前只需在仓库里配置 R2 公开地址（**不要**把密钥放进 GitHub）：

- 网页：仓库 → Settings → Secrets and variables → Actions → **Variables** → New repository variable
  - Name：`R2_PUBLIC_BASE_URL`
  - Value：与本地 `.env` 中相同的值，例如 `https://pub-xxxxxxxxxxxx.r2.dev/`
- 或命令行：

  ```bash
  gh variable set R2_PUBLIC_BASE_URL -b "https://pub-xxxxxxxxxxxx.r2.dev/" --repo pjm314159/tom-jerry-music
  ```

构建时 `vite.config.ts` 会读取 `R2_PUBLIC_BASE_URL`（构建环境变量或 `.env`）注入前端；`VITE_BASE` 由 workflow 设为 `/<仓库名>/`，本地默认 `/`。

配置好变量后重新运行部署：

```bash
gh workflow run deploy.yml --repo pjm314159/tom-jerry-music
```

修改音频后，重新执行 `pnpm upload:r2` 即可，无需重新构建站点（清单未变时）。

## 目录结构

```text
tom-jerry-music/
├─ .env.example              # R2 配置模板（复制为 .env，.env 不入库）
├─ .github/workflows/deploy.yml
├─ scripts/upload-r2.mjs     # R2 上传脚本（aws4fetch SigV4，无重型依赖）
├─ public/
│  ├─ favicon.svg
│  └─ audio/manifest.json    # 播放清单（入库）；MP3 目录不入库，本地可放此处回退
├─ src/
│  ├─ App.tsx                # 页面状态与布局
│  ├─ styles.css             # 全部样式（纯黑底 + 系统灰材质 + 单一强调色）
│  ├─ types.ts
│  ├─ lib/
│  │  ├─ audio.ts            # R2 / 本地音频地址解析
│  │  ├─ download.ts         # MP3 下载（fetch blob，失败回退新标签页）
│  │  ├─ format.ts           # 时间 / 体积格式化
│  │  ├─ library.ts          # 分类元数据与音效 / 语音归类规则
│  │  └─ use-player.ts       # 播放器状态机（队列、循环、音量、错误处理）
│  └─ components/            # Hero / Sidebar / BgmView / LibraryView / PlayerBar / QueueDrawer 等
└─ vite.config.ts
```

## 常见问题

- **点击播放提示音频地址不可用**：检查 `R2_PUBLIC_BASE_URL` 是否已配置（本地 `.env`、GitHub 仓库 Variables）、桶是否开启公开访问、`pnpm upload:r2` 是否上传成功。
- **线上还是旧地址**：GitHub Actions 在构建时注入变量，修改仓库变量后需要重新运行 workflow 才会生效。
- **R2_PUBLIC_BASE_URL 与 R2_KEY_PREFIX 的关系**：对象键为 `<R2_KEY_PREFIX>/<相对路径>`，构建与上传脚本会自动把前缀拼到公开根地址后面。例如 `R2_PUBLIC_BASE_URL=https://pub-xxx.r2.dev/`、`R2_KEY_PREFIX=audio` 最终对应 `https://pub-xxx.r2.dev/audio/`。
- **想要自定义域名**：在 R2 桶的 Settings → Custom Domains 绑定，然后把 `R2_PUBLIC_BASE_URL` 换成 `https://你的域名/`（同样会自动拼接前缀）。
