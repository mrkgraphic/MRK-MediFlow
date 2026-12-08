import { useState } from 'react'
import { RotateCcw, ArrowDownToLine, ArrowUpFromLine } from 'lucide-react'
import { useApp } from '../data/store'
import { PageHeader } from '../components/ui/PageHeader'
import { Card, CardHeader } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { DataTable, type Column } from '../components/ui/DataTable'
import { EmptyState } from '../components/ui/EmptyState'
import { useToast } from '../components/ui/Toast'
import { money, dateTimeFull } from '../lib/format'

export function Returns() {
  const { sales, purchases, getCustomer, getSupplier } = useApp()
  const { push } = useToast()
  const [tab, setTab] = useState<'customer' | 'supplier'>('customer')

  const customerReturns = sales.filter((s) => s.status === 'returned')
  const supplierReturns = purchases.filter((p) => p.status === 'pending')

  const custCols: Column<(typeof customerReturns)[number]>[] = [
    { key: 'inv', header: 'Original Invoice', render: (s) => <span className="font-semibold text-ink-900">{s.invoiceNo}</span> },
    { key: 'cust', header: 'Customer', render: (s) => <span className="text-ink-700">{getCustomer(s.customerId)?.name}</span> },
    { key: 'date', header: 'Date', render: (s) => <span className="text-ink-400">{dateTimeFull(s.date)}</span> },
    { key: 'items', header: 'Items', align: 'right', render: (s) => <span className="tabular">{s.items.length}</span> },
    { key: 'amount', header: 'Refund', align: 'right', render: (s) => <span className="font-bold tabular text-gold-700">{money(s.total)}</span> },
    { key: 'status', header: 'Status', render: () => <Badge tone="amber">Inspecting</Badge> },
  ]

  const supCols: Column<(typeof supplierReturns)[number]>[] = [
    { key: 'inv', header: 'Invoice', render: (p) => <span className="font-semibold text-ink-900">{p.invoiceNo}</span> },
    { key: 'sup', header: 'Supplier', render: (p) => <span className="text-ink-700">{getSupplier(p.supplierId)?.name}</span> },
    { key: 'date', header: 'Date', render: (p) => <span className="text-ink-400">{dateTimeFull(p.date)}</span> },
    { key: 'amount', header: 'Amount', align: 'right', render: (p) => <span className="font-bold tabular text-gold-700">{money(p.total)}</span> },
    { key: 'status', header: 'Status', render: () => <Badge tone="amber">Pending</Badge> },
  ]

  return (
    <div>
      <PageHeader
        title="Returns"
        subtitle="Customer returns and supplier returns are separate workflows"
        actions={
          <Button icon={<RotateCcw size={15} />} onClick={() => push('info', 'Start a return — capture original invoice & batch')}>
            New Return
          </Button>
        }
      />

      <div className="mb-4 flex gap-1 rounded-xl bg-surface-soft p-1 w-fit">
        <button
          onClick={() => setTab('customer')}
          className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
            tab === 'customer' ? 'bg-white text-brand-800 shadow-sm' : 'text-ink-400'
          }`}
        >
          <ArrowDownToLine size={15} /> Customer Returns
        </button>
        <button
          onClick={() => setTab('supplier')}
          className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
            tab === 'supplier' ? 'bg-white text-brand-800 shadow-sm' : 'text-ink-400'
          }`}
        >
          <ArrowUpFromLine size={15} /> Supplier Returns
        </button>
      </div>

      <Card padding="none">
        <div className="px-5 pt-4">
          <CardHeader
            title={tab === 'customer' ? 'Customer Return Register' : 'Supplier Return Register'}
            subtitle="Returned medicine requires inspection before re-stocking"
          />
        </div>
        {tab === 'customer' ? (
          customerReturns.length ? (
            <DataTable columns={custCols} rows={customerReturns} rowKey={(s) => s.id} />
          ) : (
            <EmptyState
              icon={<RotateCcw size={24} />}
              title="No customer returns yet"
              description="Capture the original invoice, item, batch and reason to process a return."
            />
          )
        ) : supplierReturns.length ? (
          <DataTable columns={supCols} rows={supplierReturns} rowKey={(p) => p.id} />
        ) : (
          <EmptyState
            icon={<ArrowUpFromLine size={24} />}
            title="No supplier returns yet"
            description="Return expired, damaged or wrongly-supplied goods with a credit note."
          />
        )}
      </Card>
    </div>
  )
}
