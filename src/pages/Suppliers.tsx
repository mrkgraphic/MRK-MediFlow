import { useMemo, useState } from 'react'
import { Plus, Search, Truck } from 'lucide-react'
import { useApp } from '../data/store'
import { PageHeader } from '../components/ui/PageHeader'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { DataTable, type Column } from '../components/ui/DataTable'
import { QuickAddSupplier } from '../components/quickadd/QuickAddSupplier'
import { money, initials } from '../lib/format'
import type { Supplier } from '../types'

export function Suppliers() {
  const { suppliers, purchases } = useApp()
  const [query, setQuery] = useState('')
  const [showAdd, setShowAdd] = useState(false)

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    return suppliers.filter((s) => !q || `${s.name} ${s.mobile} ${s.gstin}`.toLowerCase().includes(q))
  }, [suppliers, query])

  const outstanding = (id: string) =>
    suppliers.find((s) => s.id === id)?.openingBalance ?? 0

  const cols: Column<Supplier>[] = [
    {
      key: 'name',
      header: 'Supplier',
      render: (s) => (
        <div className="flex items-center gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-xs font-bold text-brand-700">
            {initials(s.name)}
          </span>
          <div>
            <p className="font-semibold text-ink-900">{s.name}</p>
            <p className="text-xs text-ink-400">{s.contactPerson || '—'}</p>
          </div>
        </div>
      ),
    },
    { key: 'mobile', header: 'Mobile', render: (s) => <span className="tabular text-ink-500">{s.mobile || '—'}</span> },
    { key: 'gstin', header: 'GSTIN', render: (s) => <span className="font-mono text-xs text-ink-500">{s.gstin || '—'}</span> },
    { key: 'terms', header: 'Terms', render: (s) => <Badge tone="gray">{s.paymentTerms}</Badge> },
    { key: 'limit', header: 'Credit Limit', align: 'right', render: (s) => <span className="tabular text-ink-500">{money(s.creditLimit)}</span> },
    {
      key: 'outstanding',
      header: 'Outstanding',
      align: 'right',
      render: (s) => <span className="font-bold tabular text-gold-700">{money(outstanding(s.id))}</span>,
    },
    {
      key: 'purchases',
      header: 'Purchases',
      align: 'right',
      render: (s) => <span className="tabular text-ink-500">{purchases.filter((p) => p.supplierId === s.id).length}</span>,
    },
  ]

  return (
    <div>
      <PageHeader
        title="Suppliers"
        subtitle={`${suppliers.length} suppliers`}
        actions={
          <Button icon={<Plus size={16} />} onClick={() => setShowAdd(true)}>
            Add Supplier
          </Button>
        }
      />

      <Card padding="none">
        <div className="flex items-center gap-2 border-b border-surface-border p-4">
          <div className="relative min-w-[220px] flex-1">
            <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-300" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search supplier…" className="input-base pl-9" />
          </div>
        </div>
        <DataTable columns={cols} rows={rows} rowKey={(s) => s.id} />
      </Card>

      <QuickAddSupplier open={showAdd} onClose={() => setShowAdd(false)} onSave={() => {}} />
    </div>
  )
}
