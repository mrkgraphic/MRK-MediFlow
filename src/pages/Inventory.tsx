import { useMemo, useState } from 'react'
import { Search, TrendingUp, PackageX, CalendarClock, AlertTriangle } from 'lucide-react'
import { useApp } from '../data/store'
import { PageHeader } from '../components/ui/PageHeader'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { DataTable, type Column } from '../components/ui/DataTable'
import { StatCard } from '../components/ui/StatCard'
import { money, dateTime, daysUntil } from '../lib/format'

export function Inventory() {
  const { batches, getMedicine, getSupplier } = useApp()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')

  const enriched = useMemo(() => {
    return batches
      .map((b) => {
        const med = getMedicine(b.medicineId)
        const days = daysUntil(b.expiryDate)
        return { b, med, days, supplier: getSupplier(b.supplierId)?.name ?? '—' }
      })
      .filter(({ b, med }) => {
        const q = query.trim().toLowerCase()
        if (q && !`${med?.name} ${b.batchNumber} ${med?.genericName}`.toLowerCase().includes(q))
          return false
        if (filter === 'low' && !(b.currentQty > 0 && b.currentQty <= 8)) return false
        if (filter === 'near' && !(daysUntil(b.expiryDate) > 0 && daysUntil(b.expiryDate) <= 90))
          return false
        if (filter === 'expired' && !(daysUntil(b.expiryDate) <= 0)) return false
        if (filter === 'out' && b.currentQty !== 0) return false
        return true
      })
      .sort((a, b) => a.days - b.days)
  }, [batches, query, filter, getMedicine, getSupplier])

  const totalUnits = batches.reduce((s, b) => s + b.currentQty, 0)
  const stockValue = batches.reduce((s, b) => s + b.currentQty * b.purchasePrice, 0)
  const lowStock = batches.filter((b) => b.currentQty > 0 && b.currentQty <= 8).length
  const nearExpiry = batches.filter((b) => {
    const d = daysUntil(b.expiryDate)
    return d > 0 && d <= 90
  }).length
  const expired = batches.filter((b) => daysUntil(b.expiryDate) <= 0).length

  const cols: Column<(typeof enriched)[number]>[] = [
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
    { key: 'supplier', header: 'Supplier', render: (r) => <span className="text-ink-500">{r.supplier}</span> },
    {
      key: 'expiry',
      header: 'Expiry',
      render: (r) => (
        <div>
          <p className="text-ink-700">{dateTime(r.b.expiryDate)}</p>
          <Badge tone={r.days <= 0 ? 'red' : r.days <= 90 ? 'amber' : 'green'}>
            {r.days <= 0 ? 'Expired' : `${r.days}d`}
          </Badge>
        </div>
      ),
    },
    {
      key: 'cost',
      header: 'Cost',
      align: 'right',
      render: (r) => <span className="tabular text-ink-500">{money(r.b.purchasePrice)}</span>,
    },
    {
      key: 'mrp',
      header: 'MRP',
      align: 'right',
      render: (r) => <span className="font-bold tabular text-brand-800">{money(r.b.mrp)}</span>,
    },
    {
      key: 'stock',
      header: 'Stock',
      align: 'right',
      render: (r) => (
        <div>
          <p className="font-bold tabular text-ink-900">{r.b.currentQty}</p>
          <p className="text-[10px] text-ink-300">of {r.b.receivedQty}</p>
        </div>
      ),
    },
    {
      key: 'value',
      header: 'Value',
      align: 'right',
      render: (r) => (
        <span className="font-semibold tabular text-ink-700">
          {money(r.b.currentQty * r.b.purchasePrice)}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => {
        if (r.days <= 0) return <Badge tone="red">Expired</Badge>
        if (r.b.currentQty === 0) return <Badge tone="red">Out of stock</Badge>
        if (r.days <= 90) return <Badge tone="amber">Near expiry</Badge>
        if (r.b.currentQty <= 8) return <Badge tone="amber">Low stock</Badge>
        return <Badge tone="green">In stock</Badge>
      },
    },
  ]

  return (
    <div>
      <PageHeader
        title="Inventory / Stock"
        subtitle={`${batches.length} batches · ${totalUnits} units on shelf`}
        actions={<Badge tone="gold">FEFO active</Badge>}
      />

      <div className="mb-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Stock Value (cost)" value={money(stockValue)} icon={<TrendingUp size={20} />} tone="green" />
        <StatCard label="Low Stock Items" value={lowStock} icon={<AlertTriangle size={20} />} tone="amber" />
        <StatCard label="Near Expiry (90d)" value={nearExpiry} icon={<CalendarClock size={20} />} tone="gold" />
        <StatCard label="Expired / Quarantine" value={expired} icon={<PackageX size={20} />} tone="red" />
      </div>

      <Card padding="none">
        <div className="flex flex-wrap items-center gap-2 border-b border-surface-border p-4">
          <div className="relative min-w-[220px] flex-1">
            <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-300" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search batch, medicine…" className="input-base pl-9" />
          </div>
          <div className="flex gap-1 rounded-lg bg-surface-soft p-1">
            {[
              ['all', 'All'],
              ['low', 'Low'],
              ['near', 'Near expiry'],
              ['expired', 'Expired'],
              ['out', 'Out'],
            ].map(([k, label]) => (
              <button
                key={k}
                onClick={() => setFilter(k)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  filter === k ? 'bg-white text-brand-800 shadow-sm' : 'text-ink-400 hover:text-brand-700'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <DataTable columns={cols} rows={enriched} rowKey={(r) => r.b.id} />
      </Card>
    </div>
  )
}
