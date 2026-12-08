import { useMemo, useState } from 'react'
import { PackagePlus, Plus, Search } from 'lucide-react'
import { useApp } from '../data/store'
import { PageHeader } from '../components/ui/PageHeader'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Badge, SyncBadge } from '../components/ui/Badge'
import { DataTable, type Column } from '../components/ui/DataTable'
import { money, dateTimeFull } from '../lib/format'
import type { Purchase } from '../types'
import { PurchaseEntry } from './PurchaseEntry'

export function Purchase() {
  const { purchases, getSupplier } = useApp()
  const [query, setQuery] = useState('')
  const [entryOpen, setEntryOpen] = useState(false)

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    return [...purchases]
      .sort((a, b) => b.date.localeCompare(a.date))
      .filter((p) => {
        if (!q) return true
        const sup = getSupplier(p.supplierId)?.name ?? ''
        return `${p.invoiceNo} ${sup}`.toLowerCase().includes(q)
      })
  }, [purchases, query, getSupplier])

  const cols: Column<Purchase>[] = [
    { key: 'inv', header: 'Invoice', render: (p) => <span className="font-semibold text-ink-900">{p.invoiceNo}</span> },
    { key: 'supplier', header: 'Supplier', render: (p) => <span className="text-ink-700">{getSupplier(p.supplierId)?.name ?? '—'}</span> },
    { key: 'date', header: 'Date', render: (p) => <span className="text-ink-400">{dateTimeFull(p.date)}</span> },
    { key: 'items', header: 'Lines', align: 'right', render: (p) => <span className="tabular">{p.items.length}</span> },
    { key: 'total', header: 'Total', align: 'right', render: (p) => <span className="font-bold tabular text-brand-800">{money(p.total)}</span> },
    { key: 'status', header: 'Status', render: (p) => <Badge tone={p.status === 'received' ? 'green' : 'amber'}>{p.status}</Badge> },
    { key: 'sync', header: 'Sync', render: (p) => <SyncBadge status={p.syncStatus} /> },
  ]

  return (
    <div>
      <PageHeader
        title="Purchase"
        subtitle={`${purchases.length} purchase invoices`}
        actions={
          <Button icon={<Plus size={16} />} onClick={() => setEntryOpen(true)}>
            New Purchase
          </Button>
        }
      />

      {entryOpen && (
        <div className="mb-5">
          <PurchaseEntry onDone={() => setEntryOpen(false)} />
        </div>
      )}

      <Card padding="none">
        <div className="flex items-center gap-2 border-b border-surface-border p-4">
          <div className="relative min-w-[220px] flex-1">
            <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-300" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search invoice or supplier…"
              className="input-base pl-9"
            />
          </div>
        </div>
        <DataTable columns={cols} rows={rows} rowKey={(p) => p.id} />
      </Card>
    </div>
  )
}
