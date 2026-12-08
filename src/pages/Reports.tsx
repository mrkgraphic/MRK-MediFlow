import { useMemo } from 'react'
import { BarChart3, FileSpreadsheet, Printer, TrendingUp } from 'lucide-react'
import { useApp } from '../data/store'
import { PageHeader } from '../components/ui/PageHeader'
import { Card, CardHeader } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { DataTable, type Column } from '../components/ui/DataTable'
import { StatCard } from '../components/ui/StatCard'
import { useToast } from '../components/ui/Toast'
import { money, moneyShort } from '../lib/format'

interface MedRow {
  name: string
  qty: number
  revenue: number
  cost: number
  profit: number
}

export function Reports() {
  const { sales, batches } = useApp()
  const { push } = useToast()

  const data = useMemo(() => {
    const totalSales = sales
      .filter((s) => s.status === 'completed')
      .reduce((s, x) => s + x.total, 0)
    const totalCost = sales
      .filter((s) => s.status === 'completed')
      .reduce((s, x) => s + x.cost, 0)
    const profit = totalSales - totalCost

    const byMed: Record<string, MedRow> = {}
    sales
      .filter((s) => s.status === 'completed')
      .forEach((s) =>
        s.items.forEach((i) => {
          const r = (byMed[i.medicineId] ??= { name: i.name, qty: 0, revenue: 0, cost: 0, profit: 0 })
          r.qty += i.qty
          r.revenue += i.total
          r.cost += i.qty * 0.62 * i.rate
          r.profit += i.total - i.qty * 0.62 * i.rate
        }),
      )

    const topMeds = Object.values(byMed)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 8)

    const stockValue = batches.reduce((s, b) => s + b.currentQty * b.purchasePrice, 0)
    const stockMrp = batches.reduce((s, b) => s + b.currentQty * b.mrp, 0)

    const pay = { cash: 0, upi: 0, card: 0, credit: 0 }
    sales
      .filter((s) => s.status === 'completed')
      .forEach((s) => s.payments.forEach((p) => (pay[p.method] += p.amount)))

    return { totalSales, totalCost, profit, topMeds, stockValue, stockMrp, pay }
  }, [sales, batches])

  const medCols: Column<MedRow>[] = [
    { key: 'name', header: 'Medicine', render: (r) => <span className="font-semibold text-ink-900">{r.name}</span> },
    { key: 'qty', header: 'Qty Sold', align: 'right', render: (r) => <span className="tabular">{r.qty}</span> },
    { key: 'revenue', header: 'Revenue', align: 'right', render: (r) => <span className="font-semibold tabular text-ink-700">{money(r.revenue)}</span> },
    { key: 'profit', header: 'Gross Profit', align: 'right', render: (r) => <span className="font-bold tabular text-brand-700">{money(r.profit)}</span> },
  ]

  const maxRev = Math.max(...data.topMeds.map((m) => m.revenue), 1)

  return (
    <div>
      <PageHeader
        title="Reports & Analytics"
        subtitle="Sales, stock valuation, profit & exports"
        actions={
          <>
            <Button variant="outline" icon={<FileSpreadsheet size={16} />} onClick={() => push('info', 'Exporting CSV…')}>
              Export CSV
            </Button>
            <Button variant="outline" icon={<Printer size={16} />} onClick={() => push('info', 'Sending to printer…')}>
              Print
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Gross Sales" value={money(data.totalSales)} icon={<BarChart3 size={20} />} tone="green" accent />
        <StatCard label="Gross Profit" value={money(data.profit)} icon={<TrendingUp size={20} />} tone="gold" delta={11.8} deltaLabel="margin" />
        <StatCard label="Stock Value (cost)" value={money(data.stockValue)} icon={<BarChart3 size={20} />} tone="gray" />
        <StatCard label="Stock Value (MRP)" value={money(data.stockMrp)} icon={<BarChart3 size={20} />} tone="green" />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card padding="none">
          <div className="px-5 pt-4">
            <CardHeader title="Top Selling Medicines" subtitle="By revenue" icon={<BarChart3 size={18} />} />
          </div>
          <DataTable columns={medCols} rows={data.topMeds} rowKey={(r) => r.name} />
        </Card>

        <div className="space-y-4">
          <Card padding="md">
            <CardHeader title="Payment Mix" subtitle="All completed sales" icon={<BarChart3 size={18} />} />
            <div className="space-y-3">
              {(
                [
                  ['Cash', data.pay.cash, 'bg-brand-600'],
                  ['UPI', data.pay.upi, 'bg-brand-300'],
                  ['Card', data.pay.card, 'bg-gold-500'],
                  ['Credit', data.pay.credit, 'bg-gold-700'],
                ] as [string, number, string][]
              ).map(([label, amount, tone]) => {
                const pct = data.totalSales ? (amount / data.totalSales) * 100 : 0
                return (
                  <div key={label}>
                    <div className="mb-1 flex justify-between text-xs">
                      <span className="font-semibold text-ink-700">{label}</span>
                      <span className="tabular text-ink-500">
                        {money(amount)} · {Math.round(pct)}%
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-surface-soft">
                      <div className={`h-full rounded-full ${tone}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                )
              })}
            </div>
          </Card>

          <Card padding="md">
            <CardHeader title="Top Products" subtitle="Revenue share" icon={<TrendingUp size={18} />} />
            <div className="space-y-2.5">
              {data.topMeds.slice(0, 5).map((m) => (
                <div key={m.name} className="flex items-center gap-3">
                  <div className="flex-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold text-ink-700">{m.name}</span>
                      <span className="tabular text-ink-400">{moneyShort(m.revenue)}</span>
                    </div>
                    <div className="mt-1 h-1.5 rounded-full bg-surface-soft">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-brand-600 to-gold-500"
                        style={{ width: `${(m.revenue / maxRev) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
