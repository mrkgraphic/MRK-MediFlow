import { useMemo } from 'react'
import {
  ShoppingCart,
  ReceiptIndianRupee,
  PackagePlus,
  Boxes,
  CalendarClock,
  AlertTriangle,
  Wallet,
  TrendingUp,
  ArrowUpRight,
} from 'lucide-react'
import { useApp } from '../data/store'
import { PageHeader } from '../components/ui/PageHeader'
import { StatCard } from '../components/ui/StatCard'
import { Card, CardHeader } from '../components/ui/Card'
import { Badge, SyncBadge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { DataTable, type Column } from '../components/ui/DataTable'
import { money, moneyShort, dateTimeFull, daysUntil } from '../lib/format'
import type { Sale } from '../types'

const isToday = (iso: string) => {
  const d = new Date(iso)
  const now = new Date()
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  )
}

export function Dashboard() {
  const { sales, purchases, batches, customers, suppliers, settings, navigate, getMedicine } =
    useApp()

  const data = useMemo(() => {
    const todaySales = sales.filter((s) => s.status === 'completed' && isToday(s.date))
    const todayTotal = todaySales.reduce((s, x) => s + x.total, 0)
    const todayCost = todaySales.reduce((s, x) => s + x.cost, 0)
    const todayProfit = todayTotal - todayCost
    const avgBill = todaySales.length ? todayTotal / todaySales.length : 0

    const pay = { cash: 0, upi: 0, card: 0, credit: 0 }
    todaySales.forEach((s) => s.payments.forEach((p) => (pay[p.method] += p.amount)))

    const monthPurchase = purchases
      .filter((p) => {
        const d = new Date(p.date)
        const now = new Date()
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
      })
      .reduce((s, p) => s + p.total, 0)

    const customerOutstanding =
      customers.reduce((s, c) => s + c.openingBalance, 0) +
      sales
        .filter((s) => s.status === 'completed')
        .reduce(
          (s, x) =>
            s + x.payments.filter((p) => p.method === 'credit').reduce((a, b) => a + b.amount, 0),
          0,
        )

    const supplierOutstanding =
      suppliers.reduce((s, c) => s + c.openingBalance, 0) +
      purchases.reduce((s, p) => s + p.total, 0)

    const lowStock = batches.filter((b) => b.currentQty > 0 && b.currentQty <= 8)
    const nearExpiry = batches.filter((b) => {
      const d = daysUntil(b.expiryDate)
      return d > 0 && d <= 90
    })
    const expired = batches.filter((b) => daysUntil(b.expiryDate) <= 0)

    const days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date()
      date.setDate(date.getDate() - (6 - i))
      const total = sales
        .filter((s) => {
          const sd = new Date(s.date)
          return (
            s.status === 'completed' &&
            sd.getFullYear() === date.getFullYear() &&
            sd.getMonth() === date.getMonth() &&
            sd.getDate() === date.getDate()
          )
        })
        .reduce((s, x) => s + x.total, 0)
      return { label: date.toLocaleDateString('en-IN', { weekday: 'short' }), total }
    })

    return {
      todayTotal,
      todayCount: todaySales.length,
      avgBill,
      todayProfit,
      pay,
      monthPurchase,
      customerOutstanding,
      supplierOutstanding,
      lowStock,
      nearExpiry,
      expired,
      days,
    }
  }, [sales, purchases, batches, customers, suppliers])

  const maxDay = Math.max(...data.days.map((d) => d.total), 1)

  const recentCols: Column<Sale>[] = [
    {
      key: 'inv',
      header: 'Invoice',
      render: (s) => <span className="font-semibold text-ink-900">{s.invoiceNo}</span>,
    },
    {
      key: 'time',
      header: 'Time',
      render: (s) => <span className="text-ink-400">{dateTimeFull(s.date)}</span>,
    },
    {
      key: 'items',
      header: 'Items',
      render: (s) => <span className="tabular">{s.items.reduce((a, i) => a + i.qty, 0)}</span>,
    },
    {
      key: 'total',
      header: 'Total',
      align: 'right',
      render: (s) => <span className="font-bold tabular text-ink-900">{money(s.total)}</span>,
    },
    {
      key: 'pay',
      header: 'Payment',
      render: (s) => (
        <Badge tone={s.payments[0]?.method === 'credit' ? 'gold' : 'green'}>
          {s.payments[0]?.method.toUpperCase()}
        </Badge>
      ),
    },
    { key: 'sync', header: 'Sync', render: (s) => <SyncBadge status={s.syncStatus} /> },
  ]

  const recent = [...sales].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6)

  return (
    <div>
      <PageHeader
        title="Good morning, Ankit"
        subtitle={`${new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} · ${settings.storeName}`}
        actions={
          <>
            <Button variant="outline" icon={<PackagePlus size={16} />} onClick={() => navigate('purchase')}>
              New Purchase
            </Button>
            <Button icon={<ShoppingCart size={16} />} onClick={() => navigate('pos')}>
              New Sale
            </Button>
          </>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Today's Sales"
          value={money(data.todayTotal)}
          icon={<ReceiptIndianRupee size={20} />}
          tone="green"
          delta={8.4}
          deltaLabel="vs yesterday"
          accent
        />
        <StatCard
          label="Bills Today"
          value={data.todayCount}
          icon={<ShoppingCart size={20} />}
          tone="gray"
          deltaLabel={`avg ${money(data.avgBill)} / bill`}
        />
        <StatCard
          label="Gross Profit (Today)"
          value={money(data.todayProfit)}
          icon={<TrendingUp size={20} />}
          tone="gold"
          delta={12.1}
          deltaLabel="margin"
        />
        <StatCard
          label="Purchase (Month)"
          value={money(data.monthPurchase)}
          icon={<PackagePlus size={20} />}
          tone="green"
          deltaLabel="received goods"
        />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Sales chart */}
        <Card className="lg:col-span-2" padding="md">
          <CardHeader
            title="Sales — last 7 days"
            subtitle="Gross billed value"
            icon={<TrendingUp size={18} />}
            action={<Badge tone="green">Real transactions</Badge>}
          />
          <div className="flex h-48 items-end gap-3">
            {data.days.map((d, i) => (
              <div key={i} className="group flex flex-1 flex-col items-center gap-2">
                <div className="relative flex w-full flex-1 items-end justify-center">
                  <div
                    className={`w-full max-w-[46px] rounded-t-lg transition-all ${
                      i === data.days.length - 1
                        ? 'bg-gradient-to-t from-brand-800 to-brand-300'
                        : 'bg-brand-100 group-hover:bg-brand-200'
                    }`}
                    style={{ height: `${Math.max((d.total / maxDay) * 100, 4)}%` }}
                  >
                    <span className="absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] font-bold text-brand-800 opacity-0 transition-opacity group-hover:opacity-100">
                      {moneyShort(d.total)}
                    </span>
                  </div>
                </div>
                <span className="text-[10px] font-semibold text-ink-400">{d.label}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Payment breakdown */}
        <Card padding="md">
          <CardHeader title="Payments Today" subtitle="By method" icon={<Wallet size={18} />} />
          <div className="space-y-3">
            <PayRow label="Cash" amount={data.pay.cash} total={data.todayTotal} tone="bg-brand-600" />
            <PayRow label="UPI" amount={data.pay.upi} total={data.todayTotal} tone="bg-brand-300" />
            <PayRow label="Card" amount={data.pay.card} total={data.todayTotal} tone="bg-gold-500" />
            <PayRow label="Credit" amount={data.pay.credit} total={data.todayTotal} tone="bg-gold-700" />
          </div>
          <div className="mt-4 border-t border-surface-border pt-3">
            <div className="flex justify-between text-sm">
              <span className="text-ink-400">Total collected</span>
              <span className="font-bold tabular text-ink-900">{money(data.todayTotal)}</span>
            </div>
            <div className="mt-1 flex justify-between text-xs">
              <span className="text-ink-400">Customer outstanding</span>
              <span className="font-semibold tabular text-gold-700">
                {money(data.customerOutstanding)}
              </span>
            </div>
            <div className="mt-1 flex justify-between text-xs">
              <span className="text-ink-400">Supplier outstanding</span>
              <span className="font-semibold tabular text-gold-700">
                {money(data.supplierOutstanding)}
              </span>
            </div>
          </div>
        </Card>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Recent transactions */}
        <Card className="lg:col-span-2" padding="none">
          <div className="px-5 pt-4">
            <CardHeader
              title="Recent Transactions"
              subtitle="Latest bills at the counter"
              icon={<ReceiptIndianRupee size={18} />}
              action={
                <Button variant="ghost" size="sm" onClick={() => navigate('reports')}>
                  View all <ArrowUpRight size={14} />
                </Button>
              }
            />
          </div>
          <DataTable columns={recentCols} rows={recent} rowKey={(s) => s.id} />
        </Card>

        {/* Alerts */}
        <div className="space-y-4">
          <Card padding="md">
            <CardHeader
              title="Stock Alerts"
              subtitle="Reorder suggestions"
              icon={<Boxes size={18} />}
            />
            <div className="space-y-2.5">
              {data.lowStock.slice(0, 4).map((b) => {
                const med = getMedicine(b.medicineId)
                return (
                  <div key={b.id} className="flex items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                      <AlertTriangle size={15} />
                    </span>
                    <div className="flex-1">
                      <p className="text-xs font-semibold text-ink-900">{med?.name}</p>
                      <p className="text-[11px] text-ink-400">Batch {b.batchNumber}</p>
                    </div>
                    <Badge tone="amber">{b.currentQty} left</Badge>
                  </div>
                )
              })}
              {data.lowStock.length === 0 && (
                <p className="py-4 text-center text-sm text-ink-300">No low-stock items</p>
              )}
            </div>
          </Card>

          <Card padding="md">
            <CardHeader
              title="Expiry Watch"
              subtitle="Batch-level alerts"
              icon={<CalendarClock size={18} />}
            />
            <div className="grid grid-cols-2 gap-2">
              <AlertBox label="Near expiry" count={data.nearExpiry.length} tone="amber" />
              <AlertBox label="Expired / quarantine" count={data.expired.length} tone="red" />
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}

function PayRow({
  label,
  amount,
  total,
  tone,
}: {
  label: string
  amount: number
  total: number
  tone: string
}) {
  const pct = total ? Math.round((amount / total) * 100) : 0
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-xs">
        <span className="font-semibold text-ink-700">{label}</span>
        <span className="tabular text-ink-500">
          {money(amount)} · {pct}%
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-surface-soft">
        <div className={`h-full rounded-full ${tone}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

function AlertBox({ label, count, tone }: { label: string; count: number; tone: 'amber' | 'red' }) {
  return (
    <div
      className={`rounded-lg border p-2.5 ${
        tone === 'amber' ? 'border-amber-200 bg-amber-50' : 'border-red-200 bg-red-50'
      }`}
    >
      <p className={`text-2xl font-extrabold tabular ${tone === 'amber' ? 'text-amber-600' : 'text-red-600'}`}>
        {count}
      </p>
      <p className="text-[11px] font-semibold text-ink-500">{label}</p>
    </div>
  )
}
