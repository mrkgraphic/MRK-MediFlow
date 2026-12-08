import { useMemo } from 'react'
import { CalendarClock, Search, PackageX, ShieldAlert } from 'lucide-react'
import { useState } from 'react'
import { useApp } from '../data/store'
import { PageHeader } from '../components/ui/PageHeader'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { DataTable, type Column } from '../components/ui/DataTable'
import { StatCard } from '../components/ui/StatCard'
import { useToast } from '../components/ui/Toast'
import { dateTime, daysUntil } from '../lib/format'
import type { Batch } from '../types'

export function Expiry() {
  const { batches, getMedicine } = useApp()
  const { push } = useToast()
  const [query, setQuery] = useState('')

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    return batches
      .map((b) => ({ b, med: getMedicine(b.medicineId), days: daysUntil(b.expiryDate) }))
      .filter((r) => r.days <= 180)
      .filter((r) => !q || `${r.med?.name} ${r.b.batchNumber}`.toLowerCase().includes(q))
      .sort((a, b) => a.days - b.days)
  }, [batches, query, getMedicine])

  const expired = batches.filter((b) => daysUntil(b.expiryDate) <= 0).length
  const near90 = batches.filter((b) => {
    const d = daysUntil(b.expiryDate)
    return d > 0 && d <= 90
  }).length
  const near180 = batches.filter((b) => {
    const d = daysUntil(b.expiryDate)
    return d > 90 && d <= 180
  }).length

  const cols: Column<(typeof rows)[number]>[] = [
    {
      key: 'med',
      header: 'Medicine',
      render: (r) => (
        <div>
          <p className="font-semibold text-ink-900">{r.med?.name}</p>
          <p className="text-xs text-ink-400">{r.med?.genericName}</p>
        </div>
      ),
    },
    { key: 'batch', header: 'Batch', render: (r) => <span className="font-medium text-ink-700">{r.b.batchNumber}</span> },
    { key: 'mfg', header: 'Mfg', render: (r) => <span className="text-ink-500">{r.b.mfgDate ? dateTime(r.b.mfgDate) : '—'}</span> },
    {
      key: 'exp',
      header: 'Expiry',
      render: (r) => (
        <div>
          <p className="text-ink-700">{dateTime(r.b.expiryDate)}</p>
          <Badge tone={r.days <= 0 ? 'red' : r.days <= 90 ? 'amber' : 'gold'}>
            {r.days <= 0 ? 'Expired' : `${r.days}d left`}
          </Badge>
        </div>
      ),
    },
    { key: 'qty', header: 'Qty', align: 'right', render: (r) => <span className="font-bold tabular text-ink-900">{r.b.currentQty}</span> },
    {
      key: 'action',
      header: '',
      align: 'right',
      render: (r) =>
        r.days <= 0 ? (
          <Button size="sm" variant="outline" icon={<PackageX size={13} />} onClick={() => push('info', `Quarantined ${r.b.batchNumber} — awaiting disposal`) }>
            Quarantine
          </Button>
        ) : (
          <Button size="sm" variant="ghost" icon={<ShieldAlert size={13} />} onClick={() => push('info', 'Flagged for supplier return / recall')}>
            Flag
          </Button>
        ),
    },
  ]

  return (
    <div>
      <PageHeader
        title="Expiry & Recall"
        subtitle="Batch-level alerts · 180 / 90 / 30 day windows"
        actions={<Badge tone="amber">Expired stock blocked from sale</Badge>}
      />

      <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Expired / Quarantine" value={expired} icon={<PackageX size={20} />} tone="red" />
        <StatCard label="Near Expiry (≤90d)" value={near90} icon={<CalendarClock size={20} />} tone="amber" />
        <StatCard label="Watch (91–180d)" value={near180} icon={<CalendarClock size={20} />} tone="gold" />
      </div>

      <Card padding="none">
        <div className="flex items-center gap-2 border-b border-surface-border p-4">
          <div className="relative min-w-[220px] flex-1">
            <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-300" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search batch…" className="input-base pl-9" />
          </div>
        </div>
        <DataTable columns={cols} rows={rows} rowKey={(r) => r.b.id} />
      </Card>
    </div>
  )
}
