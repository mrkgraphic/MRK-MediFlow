import { useMemo } from 'react'
import { Wallet, Banknote, Smartphone, CreditCard, TrendingUp } from 'lucide-react'
import { useApp } from '../data/store'
import { PageHeader } from '../components/ui/PageHeader'
import { Card, CardHeader } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { DataTable, type Column } from '../components/ui/DataTable'
import { StatCard } from '../components/ui/StatCard'
import { money, dateTimeFull } from '../lib/format'

export function Accounts() {
  const { sales, purchases, expenses, getCustomer, getSupplier } = useApp()

  const totals = useMemo(() => {
    const t = { cash: 0, upi: 0, card: 0, credit: 0 }
    sales
      .filter((s) => s.status === 'completed')
      .forEach((s) => s.payments.forEach((p) => (t[p.method] += p.amount)))
    return t
  }, [sales])

  const expenseTotal = expenses.reduce((s, e) => s + e.amount, 0)
  const purchaseTotal = purchases.reduce((s, p) => s + p.total, 0)
  const collected = totals.cash + totals.upi + totals.card
  const net = collected - expenseTotal - purchaseTotal

  interface LedgerRow {
    id: string
    date: string
    ref: string
    party: string
    type: 'Sale' | 'Purchase' | 'Expense'
    amount: number
    direction: 'in' | 'out'
  }

  const ledger: LedgerRow[] = useMemo(() => {
    const rows: LedgerRow[] = []
    sales
      .filter((s) => s.status === 'completed')
      .forEach((s) =>
        rows.push({
          id: s.id,
          date: s.date,
          ref: s.invoiceNo,
          party: getCustomer(s.customerId)?.name ?? 'Walk-in',
          type: 'Sale',
          amount: s.total,
          direction: 'in',
        }),
      )
    purchases.forEach((p) =>
      rows.push({
        id: p.id,
        date: p.date,
        ref: p.invoiceNo,
        party: getSupplier(p.supplierId)?.name ?? '—',
        type: 'Purchase',
        amount: p.total,
        direction: 'out',
      }),
    )
    expenses.forEach((e) =>
      rows.push({ id: e.id, date: e.date, ref: 'EXP', party: e.payee, type: 'Expense', amount: e.amount, direction: 'out' }),
    )
    return rows.sort((a, b) => b.date.localeCompare(a.date))
  }, [sales, purchases, expenses, getCustomer, getSupplier])

  const cols: Column<LedgerRow>[] = [
    { key: 'date', header: 'Date', render: (r) => <span className="text-ink-400">{dateTimeFull(r.date)}</span> },
    { key: 'ref', header: 'Reference', render: (r) => <span className="font-semibold text-ink-900">{r.ref}</span> },
    { key: 'party', header: 'Party', render: (r) => <span className="text-ink-700">{r.party}</span> },
    {
      key: 'type',
      header: 'Type',
      render: (r) => (
        <Badge tone={r.type === 'Sale' ? 'green' : r.type === 'Purchase' ? 'blue' : 'amber'}>{r.type}</Badge>
      ),
    },
    {
      key: 'amount',
      header: 'Amount',
      align: 'right',
      render: (r) => (
        <span className={`font-bold tabular ${r.direction === 'in' ? 'text-brand-700' : 'text-gold-700'}`}>
          {r.direction === 'in' ? '+' : '−'}{money(r.amount)}
        </span>
      ),
    },
  ]

  return (
    <div>
      <PageHeader title="Accounts & Payments" subtitle="Cash book, collections, ledger & reconciliation" />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Cash Collected" value={money(totals.cash)} icon={<Banknote size={20} />} tone="green" />
        <StatCard label="UPI Received" value={money(totals.upi)} icon={<Smartphone size={20} />} tone="green" />
        <StatCard label="Card Received" value={money(totals.card)} icon={<CreditCard size={20} />} tone="gold" />
        <StatCard label="Credit Sales" value={money(totals.credit)} icon={<Wallet size={20} />} tone="gray" />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card padding="md">
          <CardHeader title="Financial Position" subtitle="Period summary" icon={<TrendingUp size={18} />} />
          <div className="space-y-2 text-sm">
            <Row label="Total collected" value={money(collected)} />
            <Row label="Purchases" value={money(purchaseTotal)} />
            <Row label="Expenses" value={money(expenseTotal)} />
            <div className="border-t border-surface-border pt-2">
              <Row label="Net cash position" value={money(net)} strong />
            </div>
          </div>
        </Card>

        <Card padding="none" className="lg:col-span-2">
          <div className="px-5 pt-4">
            <CardHeader title="Ledger Entries" subtitle="Sales, purchases & expenses" icon={<Wallet size={18} />} />
          </div>
          <DataTable columns={cols} rows={ledger.slice(0, 10)} rowKey={(r) => r.id} />
        </Card>
      </div>
    </div>
  )
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex justify-between">
      <span className={strong ? 'font-bold text-ink-900' : 'text-ink-400'}>{label}</span>
      <span className={`tabular ${strong ? 'font-extrabold text-brand-800' : 'font-semibold text-ink-700'}`}>
        {value}
      </span>
    </div>
  )
}
