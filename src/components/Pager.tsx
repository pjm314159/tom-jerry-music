import { IconChevronLeft, IconChevronRight } from './Icons'

interface PagerProps {
  page: number
  pageCount: number
  total: number
  pageSize: number
  onChange: (page: number) => void
}

function pageWindow(current: number, total: number): (number | '…')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)
  const set = new Set<number>([1, total, current - 1, current, current + 1])
  if (current <= 3) {
    set.add(2)
    set.add(3)
    set.add(4)
  }
  if (current >= total - 2) {
    set.add(total - 1)
    set.add(total - 2)
    set.add(total - 3)
  }
  const nums = [...set].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b)
  const out: (number | '…')[] = []
  nums.forEach((n, i) => {
    if (i > 0 && n - nums[i - 1] > 1) out.push('…')
    out.push(n)
  })
  return out
}

export function Pager({ page, pageCount, total, pageSize, onChange }: PagerProps) {
  const pages = pageWindow(page, pageCount)
  return (
    <nav className="pager" aria-label="分页">
      <button disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label="上一页">
        <IconChevronLeft size={14} /> 上一页
      </button>
      {pages.map((p, i) =>
        p === '…' ? (
          <span key={`dots-${i}`} className="pager-dots">
            …
          </span>
        ) : (
          <button
            key={p}
            className={p === page ? 'on' : ''}
            onClick={() => onChange(p)}
            aria-current={p === page ? 'page' : undefined}
          >
            {p}
          </button>
        ),
      )}
      <button disabled={page >= pageCount} onClick={() => onChange(page + 1)} aria-label="下一页">
        下一页 <IconChevronRight size={14} />
      </button>
      <span className="pager-info">
        第 {page} / {pageCount} 页 · 每页 {pageSize} 条 · 共 {total} 条
      </span>
    </nav>
  )
}
