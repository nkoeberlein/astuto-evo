import type { PostStatus } from '@/api/client'
import { cn } from '@/lib/utils'

// Status as a colored dot with its name: the same everywhere (lists, post, roadmap, filters)
export function StatusBadge({
  status,
  className,
}: {
  status: PostStatus | undefined
  className?: string
}) {
  if (!status) return null
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap text-foreground',
        className,
      )}
    >
      <StatusDot color={status.color} />
      {status.name}
    </span>
  )
}

export function StatusDot({ color }: { color: string }) {
  return (
    <span className="size-2 shrink-0 rounded-full" style={{ backgroundColor: color }} aria-hidden />
  )
}
