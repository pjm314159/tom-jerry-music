import type { CSSProperties } from 'react'

/** 把 CSS 自定义属性对象安全地转成 React style */
export function cssVars(vars: Record<string, string | number>): CSSProperties {
  return vars as unknown as CSSProperties
}
