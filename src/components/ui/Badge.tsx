import type { ReactNode } from 'react'

type Tone = 'green' | 'gold' | 'gray' | 'red' | 'amber' | 'blue'

const tones: Record<Tone, string> = {
  green: 'bg-brand-50 text-brand-800 ring-brand-200',
  gold: 'bg-gold-100 text-gold-800 ring-gold-300',
  gray: 'bg-ink-100 text-ink-500 ring-ink-200',
  red: 'bg-red-50 text-red-700 ring-red-200',
  amber: 'bg-amber-50 text-amber-700 ring-amber-200',
  blue: 'bg-sky-50 text-sky-700 ring-sky-200',
}

export function Badge({
  tone = 'gray',
  children,
  className = '',
}: {
  tone?: Tone
  children: ReactNode
  className?: string
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  )
}

export function SyncBadge({ status }: { status: string }) {
  const map: Record<string, { tone: Tone; label: string }> = {
    synced: { tone: 'green', label: 'Synced' },
    pending: { tone: 'gold', label: 'Pending sync' },
    syncing: { tone: 'blue', label: 'Syncing' },
    failed: { tone: 'red', label: 'Failed' },
    needs_review: { tone: 'amber', label: 'Needs review' },
  }
  const item = map[status] ?? { tone: 'gray' as Tone, label: status }
  return <Badge tone={item.tone}>{item.label}</Badge>
}
