import { useMemo, useState } from 'react'
import { Plus, Search, Users } from 'lucide-react'
import { useApp } from '../data/store'
import { PageHeader } from '../components/ui/PageHeader'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { DataTable, type Column } from '../components/ui/DataTable'
import { QuickAddCustomer } from '../components/quickadd/QuickAddCustomer'
import { money, initials } from '../lib/format'
import type { Customer } from '../types'

export function Customers() {
  const { customers, sales } = useApp()
  const [query, setQuery] = useState('')
  const [showAdd, setShowAdd] = useState(false)

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    return customers.filter((c) => !q || `${c.name} ${c.mobile}`.toLowerCase().includes(q))
  }, [customers, query])

  const creditUsed = (id: string) =>
    sales
      .filter((s) => s.customerId === id && s.status === 'completed')
      .reduce((s, x) => s + x.payments.filter((p) => p.method === 'credit').reduce((a, b) => a + b.amount, 0), 0)

  const cols: Column<Customer>[] = [
    {
      key: 'name',
      header: 'Customer',
      render: (c) => (
        <div className="flex items-center gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-xs font-bold text-brand-700">
            {initials(c.name)}
          </span>
          <div>
            <p className="font-semibold text-ink-900">{c.name}</p>
            <p className="text-xs text-ink-400">{c.mobile || 'No mobile'}</p>
          </div>
        </div>
      ),
    },
    { key: 'address', header: 'Address', render: (c) => <span className="text-ink-500">{c.address || '—'}</span> },
    {
      key: 'type',
      header: 'Type',
      render: (c) => (
        <Badge tone={c.type === 'credit' ? 'gold' : c.type === 'corporate' ? 'blue' : 'green'}>{c.type}</Badge>
      ),
    },
    {
      key: 'balance',
      header: 'Credit Balance',
      align: 'right',
      render: (c) => <span className="font-bold tabular text-gold-700">{money(c.openingBalance)}</span>,
    },
    {
      key: 'bills',
      header: 'Bills',
      align: 'right',
      render: (c) => <span className="tabular text-ink-500">{sales.filter((s) => s.customerId === c.id).length}</span>,
    },
    {
      key: 'credit',
      header: 'Credit Used',
      align: 'right',
      render: (c) => <span className="tabular text-ink-500">{money(creditUsed(c.id))}</span>,
    },
  ]

  return (
    <div>
      <PageHeader
        title="Customers"
        subtitle={`${customers.length} customers`}
        actions={
          <Button icon={<Plus size={16} />} onClick={() => setShowAdd(true)}>
            Add Customer
          </Button>
        }
      />

      <Card padding="none">
        <div className="flex items-center gap-2 border-b border-surface-border p-4">
          <div className="relative min-w-[220px] flex-1">
            <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-300" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search customer…" className="input-base pl-9" />
          </div>
        </div>
        <DataTable columns={cols} rows={rows} rowKey={(c) => c.id} />
      </Card>

      <QuickAddCustomer open={showAdd} onClose={() => setShowAdd(false)} onSave={() => {}} />
    </div>
  )
}
