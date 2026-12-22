import type { ReactNode } from 'react'

interface IconProps {
  size?: number
  className?: string
}

function Stroke({ size = 18, className, children }: IconProps & { children: ReactNode }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

function Solid({ size = 18, className, children }: IconProps & { children: ReactNode }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      {children}
    </svg>
  )
}

export function IconPlay({ size = 18, className }: IconProps) {
  return (
    <Solid size={size} className={className}>
      <path
        d="M8 5.2v13.6a.9.9 0 0 0 1.38.76l10.6-6.8a.9.9 0 0 0 0-1.52L9.38 4.44A.9.9 0 0 0 8 5.2Z"
        fill="currentColor"
      />
    </Solid>
  )
}

export function IconPause({ size = 18, className }: IconProps) {
  return (
    <Solid size={size} className={className}>
      <rect x="6.5" y="5" width="4" height="14" rx="1.4" fill="currentColor" />
      <rect x="13.5" y="5" width="4" height="14" rx="1.4" fill="currentColor" />
    </Solid>
  )
}

export function IconPrev({ size = 18, className }: IconProps) {
  return (
    <Solid size={size} className={className}>
      <rect x="4.5" y="5" width="2.4" height="14" rx="1.1" fill="currentColor" />
      <path
        d="M19.2 6.3v11.4a.8.8 0 0 1-1.25.66l-8.3-5.7a.8.8 0 0 1 0-1.32l8.3-5.7a.8.8 0 0 1 1.25.66Z"
        fill="currentColor"
      />
    </Solid>
  )
}

export function IconNext({ size = 18, className }: IconProps) {
  return (
    <Solid size={size} className={className}>
      <rect x="17.1" y="5" width="2.4" height="14" rx="1.1" fill="currentColor" />
      <path
        d="M4.8 6.3v11.4a.8.8 0 0 0 1.25.66l8.3-5.7a.8.8 0 0 0 0-1.32l-8.3-5.7a.8.8 0 0 0-1.25.66Z"
        fill="currentColor"
      />
    </Solid>
  )
}

export function IconLoop({ size = 16, className }: IconProps) {
  return (
    <Stroke size={size} className={className}>
      <path d="m17 2 4 4-4 4" />
      <path d="M3 11v-1a4 4 0 0 1 4-4h14" />
      <path d="m7 22-4-4 4-4" />
      <path d="M21 13v1a4 4 0 0 1-4 4H3" />
    </Stroke>
  )
}

export function IconDownload({ size = 16, className }: IconProps) {
  return (
    <Stroke size={size} className={className}>
      <path d="M12 3v12" />
      <path d="m7 11 5 5 5-5" />
      <path d="M5 21h14" />
    </Stroke>
  )
}

export function IconSearch({ size = 16, className }: IconProps) {
  return (
    <Stroke size={size} className={className}>
      <circle cx="11" cy="11" r="7" />
      <path d="m16.5 16.5 4.5 4.5" />
    </Stroke>
  )
}

export function IconX({ size = 16, className }: IconProps) {
  return (
    <Stroke size={size} className={className}>
      <path d="M6 6l12 12M18 6 6 18" />
    </Stroke>
  )
}

export function IconQueue({ size = 18, className }: IconProps) {
  return (
    <Stroke size={size} className={className}>
      <path d="M4 6h16M4 12h16M4 18h10" />
      <path d="M18 15v5" />
      <path d="M18 15l3-.8" />
    </Stroke>
  )
}

export function IconVolume({ size = 18, className }: IconProps) {
  return (
    <Stroke size={size} className={className}>
      <path d="M11 5 6 9H3v6h3l5 4V5Z" />
      <path d="M15.5 8.5a5 5 0 0 1 0 7" />
      <path d="M18.5 5.5a9 9 0 0 1 0 13" />
    </Stroke>
  )
}

export function IconVolumeX({ size = 18, className }: IconProps) {
  return (
    <Stroke size={size} className={className}>
      <path d="M11 5 6 9H3v6h3l5 4V5Z" />
      <path d="m16 9 5 6m0-6-5 6" />
    </Stroke>
  )
}

export function IconShuffle({ size = 16, className }: IconProps) {
  return (
    <Stroke size={size} className={className}>
      <path d="M16 3h5v5" />
      <path d="M4 20 21 3" />
      <path d="M21 16v5h-5" />
      <path d="m15 15 6 6" />
      <path d="m4 4 5 5" />
    </Stroke>
  )
}

export function IconMusic({ size = 18, className }: IconProps) {
  return (
    <Stroke size={size} className={className}>
      <path d="M9 18V5l11-2v13" />
      <circle cx="6" cy="18" r="3" />
      <circle cx="17" cy="16" r="3" />
    </Stroke>
  )
}

export function IconWave({ size = 18, className }: IconProps) {
  return (
    <Stroke size={size} className={className}>
      <path d="M4 10v4M8 6v12M12 3v18M16 7v10M20 10v4" />
    </Stroke>
  )
}

export function IconMic({ size = 18, className }: IconProps) {
  return (
    <Stroke size={size} className={className}>
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5 11a7 7 0 0 0 14 0" />
      <path d="M12 18v3" />
    </Stroke>
  )
}

export function IconGithub({ size = 18, className }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2.17c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.23-1.28-5.23-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.8 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.12 3.05.74.81 1.18 1.84 1.18 3.1 0 4.43-2.69 5.41-5.25 5.69.41.36.78 1.06.78 2.14v3.17c0 .31.2.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z"
        fill="currentColor"
      />
    </svg>
  )
}

export function IconChevronLeft({ size = 16, className }: IconProps) {
  return (
    <Stroke size={size} className={className}>
      <path d="m15 6-6 6 6 6" />
    </Stroke>
  )
}

export function IconChevronRight({ size = 16, className }: IconProps) {
  return (
    <Stroke size={size} className={className}>
      <path d="m9 6 6 6-6 6" />
    </Stroke>
  )
}

export function IconLogo({ size = 24, className }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5.2 8 4.4 2l5.4 3.9Z" fill="currentColor" />
      <path d="M18.8 8l.8-6-5.4 3.9Z" fill="currentColor" />
      <circle cx="12" cy="13.4" r="8.2" fill="currentColor" />
      <circle cx="12" cy="13.4" r="5.7" fill="none" stroke="rgba(0,0,0,.35)" strokeWidth=".9" />
      <circle cx="12" cy="13.4" r="3.4" fill="none" stroke="rgba(0,0,0,.35)" strokeWidth=".9" />
      <circle cx="12" cy="13.4" r="2.1" fill="#111113" />
      <circle cx="12" cy="13.4" r=".75" fill="#fa2d48" />
    </svg>
  )
}
