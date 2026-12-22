import { IconLogo } from './Icons'

interface EmptyStateProps {
  title: string
  hint: string
  actionLabel?: string
  onAction?: () => void
}

export function EmptyState({ title, hint, actionLabel, onAction }: EmptyStateProps) {
  return (
    <div className="empty">
      <span className="empty-art" aria-hidden="true">
        <IconLogo size={30} />
      </span>
      <b>{title}</b>
      <span>{hint}</span>
      {actionLabel && onAction && (
        <button className="btn-secondary empty-btn" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  )
}
