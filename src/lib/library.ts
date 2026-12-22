import type { Cat } from '../types'

export interface CatMeta {
  key: Cat
  label: string
  short: string
  kicker: string
  desc: string
}

export const CAT_META: Record<Cat, CatMeta> = {
  bgm: {
    key: 'bgm',
    label: '背景音乐',
    short: 'BGM',
    kicker: '原声音乐',
    desc: '主界面、追击对局与活动配乐全收录，按游戏内使用场景整理为四类；另含 28 段旧版 S7 补全曲目。',
  },
  sfx: {
    key: 'sfx',
    label: '音效',
    short: 'SFX',
    kicker: '音效素材',
    desc: '技能、角色、道具、界面与玩法音效，按来源前缀自动归类，支持搜索与分页浏览。',
  },
  vo: {
    key: 'vo',
    label: '语音',
    short: 'VOICE',
    kicker: '中文语音',
    desc: '中文角色语音与系统播报，可按来源角色筛选，或直接搜索台词文件名。',
  },
}

export const CAT_ORDER: Cat[] = ['bgm', 'sfx', 'vo']

export interface BgmGroupMeta {
  key: string
  label: string
  desc: string
}

const BGM_GROUP_DESC: Record<string, string> = {
  ui: '大厅、主界面与活动循环配乐',
  pursue: '对局中的追击、紧张与情境音乐',
  battle: '对局战斗主旋律',
  others: '节日活动、环境氛围与特别曲目',
}

export function bgmGroupMeta(key: string, fallbackLabel: string): BgmGroupMeta {
  return {
    key,
    label: fallbackLabel || key,
    desc: BGM_GROUP_DESC[key] ?? '',
  }
}

export interface SfxGroupMeta {
  key: string
  label: string
}

export const SFX_GROUPS: SfxGroupMeta[] = [
  { key: 'skill', label: '技能音效' },
  { key: 'item', label: '道具音效' },
  { key: 'ui', label: '界面音效' },
  { key: 'show', label: '演出展示' },
  { key: 'vo', label: '语音播报' },
  { key: 'cha', label: '角色音效' },
  { key: 'npc', label: 'NPC / 怪物' },
  { key: 'wanfa', label: '玩法音效' },
  { key: 'act', label: '动作交互' },
  { key: 'other', label: '其他' },
]

export function sfxGroupOf(sourceFile: string): string {
  const stem = sourceFile.replace(/\.fsb$/i, '').toLowerCase()
  if (stem.startsWith('skill')) return 'skill'
  if (stem.startsWith('item')) return 'item'
  if (stem.startsWith('ui')) return 'ui'
  if (stem.startsWith('show')) return 'show'
  if (stem.startsWith('vo')) return 'vo'
  if (stem.startsWith('npc')) return 'npc'
  if (stem.startsWith('wanfa')) return 'wanfa'
  if (stem.startsWith('act')) return 'act'
  if (stem.startsWith('cha')) return 'cha'
  return 'other'
}

/** 语音来源角色：vo_adult_bigbrother_1.fsb → adult_bigbrother */
export function voCharacterOf(sourceFile: string): string {
  let stem = sourceFile.replace(/\.fsb$/i, '').toLowerCase()
  stem = stem.replace(/^vo_/, '').replace(/_\d+$/, '')
  return stem || 'unknown'
}

export const PAGE_SIZE = 60
