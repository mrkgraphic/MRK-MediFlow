import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Search,
  ScanBarcode,
  Plus,
  Minus,
  Trash2,
  User,
  UserPlus,
  ShoppingCart,
  CreditCard,
  Pause,
  Printer,
  X,
  PackageX,
} from 'lucide-react'
import { useApp } from '../data/store'
import { PageHeader } from '../components/ui/PageHeader'
import { Button } from '../components/ui/Button'
import { Card, CardHeader } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Modal } from '../components/ui/Modal'
import { Field, Input, Select } from '../components/ui/Field'
import { QuickAddCustomer } from '../components/quickadd/QuickAddCustomer'
import { useToast } from '../components/ui/Toast'
import { money, daysUntil, uid } from '../lib/format'
import type { SaleItem, PaymentMethod, Customer, Batch } from '../types'

export function POS() {
  const {
    medicines,
    batches,
    customers,
    getMedicine,
    batchesFor,
    completeSale,
    holdSale,
    settings,
  } = useApp()
  const { push } = useToast()

  const [query, setQuery] = useState('')
  const [customerId, setCustomerId] = useState('cus_001')
  const [cart, setCart] = useState<SaleItem[]>([])
  const [discount, setDiscount] = useState(0)
  const [qaCustomer, setQaCustomer] = useState(false)
  const [payOpen, setPayOpen] = useState(false)
  const searchRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'F2') {
        e.preventDefault()
        searchRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return medicines.slice(0, 6)
    return medicines
      .filter(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          m.genericName.toLowerCase().includes(q) ||
          m.barcode.includes(q),
      )
      .slice(0, 8)
  }, [query, medicines])

  const bestBatch = (medicineId: string): Batch | undefined => {
    const list = batchesFor(medicineId)
      .filter((b) => b.currentQty > 0 && daysUntil(b.expiryDate) > 0)
      .sort((a, b) => new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime())
    return list[0]
  }

  const addToCart = (medicineId: string) => {
    const med = getMedicine(medicineId)
    const batch = bestBatch(medicineId)
    if (!med) return
    if (!batch) {
      push('error', `No saleable batch for ${med.name}`)
      return
    }
    setCart((c) => {
      const existing = c.find((i) => i.medicineId === medicineId)
      if (existing) {
        if (existing.qty >= batch.currentQty) {
          push('error', 'Stock limit reached for this batch')
          return c
        }
        return c.map((i) =>
          i.medicineId === medicineId ? { ...i, qty: i.qty + 1, total: +(i.qty + 1) * i.rate } : i,
        )
      }
      const item: SaleItem = {
        id: uid('si'),
        medicineId,
        batchId: batch.id,
        name: med.name,
        batchNumber: batch.batchNumber,
        expiryDate: batch.expiryDate,
        qty: 1,
        freeQty: 0,
        rate: batch.sellingPrice,
        mrp: batch.mrp,
        taxRate: med.gstRate,
        discount: 0,
        total: batch.sellingPrice,
      }
      return [...c, item]
    })
  }

  const setQty = (id: string, qty: number) => {
    setCart((c) =>
      c
        .map((i) => {
          if (i.id !== id) return i
          const batch = batches.find((b) => b.id === i.batchId)
          const capped = Math.max(1, Math.min(qty, batch?.currentQty ?? qty))
          return { ...i, qty: capped, total: +(capped * i.rate).toFixed(2) }
        })
        .filter((i) => i.qty > 0),
    )
  }

  const removeItem = (id: string) => setCart((c) => c.filter((i) => i.id !== id))

  const subtotal = cart.reduce((s, i) => s + i.total, 0)
  const tax = cart.reduce((s, i) => s + (i.total * i.taxRate) / 100, 0)
  const total = Math.max(0, subtotal - discount + tax)

  const customer = customers.find((c) => c.id === customerId)

  const clearBill = () => {
    setCart([])
    setDiscount(0)
    setCustomerId('cus_001')
  }

  return (
    <div>
      <PageHeader
        title="Sales / POS"
        subtitle="Barcode-first billing · F2 to search"
        actions={
          <>
            <Button variant="outline" icon={<Pause size={16} />} disabled={cart.length === 0}>
              Hold Bill
            </Button>
            <Button variant="outline" icon={<Printer size={16} />} disabled={cart.length === 0}>
              Print
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_400px]">
        {/* Left: search + products */}
        <div className="space-y-4">
          <Card padding="md">
            <div className="flex flex-col gap-3 lg:flex-row">
              <div className="relative flex-1">
                <ScanBarcode size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-brand-600" />
                <input
                  ref={searchRef}
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Scan barcode or search medicine…"
                  className="input-base pl-9 pr-4"
                />
              </div>
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <User size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-300" />
                  <Select
                    value={customerId}
                    onChange={(e) => setCustomerId(e.target.value)}
                    className="pl-9"
                  >
                    {customers.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                        {c.mobile ? ` · ${c.mobile}` : ''}
                      </option>
                    ))}
                  </Select>
                </div>
                <Button
                  variant="soft"
                  size="md"
                  onClick={() => setQaCustomer(true)}
                  icon={<UserPlus size={15} />}
                  title="Quick add customer"
                >
                  Add
                </Button>
              </div>
            </div>
          </Card>

          <Card padding="none">
            <div className="border-b border-surface-border px-5 py-3">
              <p className="text-xs font-bold uppercase tracking-wide text-ink-400">
                {query ? 'Search results' : 'Frequently dispensed'}
              </p>
            </div>
            <div className="grid grid-cols-1 gap-px bg-surface-border sm:grid-cols-2 lg:grid-cols-3">
              {results.map((med) => {
                const batch = bestBatch(med.id)
                const stock = batch?.currentQty ?? 0
                return (
                  <button
                    key={med.id}
                    onClick={() => addToCart(med.id)}
                    className="group flex flex-col items-start gap-1.5 bg-white p-4 text-left transition-colors hover:bg-brand-50"
                  >
                    <div className="flex w-full items-start justify-between">
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-700 transition-colors group-hover:bg-brand-800 group-hover:text-white">
                        <PackageX size={17} />
                      </span>
                      <Badge tone={stock <= 8 ? 'amber' : 'green'}>{stock} in stock</Badge>
                    </div>
                    <p className="mt-1 text-sm font-bold leading-tight text-ink-900">{med.name}</p>
                    <p className="text-xs text-ink-400">
                      {med.genericName} · {med.packSize}
                    </p>
                    <div className="mt-1 flex w-full items-center justify-between">
                      <span className="text-base font-extrabold tabular text-brand-800">
                        {money(batch?.sellingPrice ?? 0)}
                      </span>
                      <span className="flex h-6 w-6 items-center justify-center rounded-md bg-brand-50 text-brand-700 opacity-0 transition-opacity group-hover:opacity-100">
                        <Plus size={14} />
                      </span>
                    </div>
                  </button>
                )
              })}
              {results.length === 0 && (
                <div className="col-span-full flex flex-col items-center gap-2 bg-white py-10 text-center">
                  <Search size={22} className="text-ink-300" />
                  <p className="text-sm text-ink-400">No medicine matches "{query}"</p>
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Cart */}
        <div className="space-y-4">
          <Card padding="none" className="overflow-hidden">
            <div className="flex items-center justify-between bg-brand-800 px-5 py-3 text-white">
              <div className="flex items-center gap-2">
                <ShoppingCart size={16} />
                <span className="text-sm font-bold">Current Bill</span>
                <Badge tone="gold">{cart.length} item(s)</Badge>
              </div>
              <button
                onClick={clearBill}
                className="rounded-lg p-1.5 text-white/70 transition-colors hover:bg-white/10 hover:text-white"
                aria-label="Clear bill"
              >
                <X size={16} />
              </button>
            </div>

            <div className="scroll-thin max-h-[42vh] overflow-y-auto">
              {cart.length === 0 ? (
                <div className="flex flex-col items-center gap-2 py-14 text-center">
                  <ShoppingCart size={24} className="text-ink-200" />
                  <p className="text-sm font-medium text-ink-400">Cart is empty</p>
                  <p className="text-xs text-ink-300">Search or scan a medicine to begin</p>
                </div>
              ) : (
                cart.map((item) => {
                  const batch = batches.find((b) => b.id === item.batchId)
                  const expDays = batch ? daysUntil(batch.expiryDate) : 0
                  return (
                    <div
                      key={item.id}
                      className="flex items-center gap-3 border-b border-surface-border px-4 py-3"
                    >
                      <div className="flex-1">
                        <p className="text-sm font-bold text-ink-900">{item.name}</p>
                        <div className="mt-0.5 flex items-center gap-2 text-[11px] text-ink-400">
                          <span>Batch {item.batchNumber}</span>
                          <span>·</span>
                          <span className={expDays <= 90 ? 'text-amber-600' : ''}>
                            exp {expDays}d
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => setQty(item.id, item.qty - 1)}
                          className="flex h-7 w-7 items-center justify-center rounded-md border border-surface-border text-ink-500 hover:bg-surface-soft"
                          aria-label="Decrease"
                        >
                          <Minus size={13} />
                        </button>
                        <span className="w-8 text-center text-sm font-bold tabular text-ink-900">
                          {item.qty}
                        </span>
                        <button
                          onClick={() => setQty(item.id, item.qty + 1)}
                          className="flex h-7 w-7 items-center justify-center rounded-md border border-surface-border text-ink-500 hover:bg-surface-soft"
                          aria-label="Increase"
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                      <div className="w-16 text-right text-sm font-bold tabular text-brand-800">
                        {money(item.rate * item.qty)}
                      </div>
                      <button
                        onClick={() => removeItem(item.id)}
                        className="rounded-md p-1.5 text-ink-300 transition-colors hover:bg-red-50 hover:text-red-600"
                        aria-label="Remove"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  )
                })
              )}
            </div>

            <div className="space-y-2 border-t border-surface-border bg-surface-subtle p-4">
              <div className="flex justify-between text-sm">
                <span className="text-ink-400">Subtotal</span>
                <span className="font-semibold tabular text-ink-900">{money(subtotal)}</span>
              </div>
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="text-ink-400">Discount</span>
                <div className="relative w-28">
                  <span className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-xs text-ink-300">
                    ₹
                  </span>
                  <input
                    type="number"
                    min={0}
                    value={discount || ''}
                    onChange={(e) => setDiscount(Math.max(0, parseFloat(e.target.value) || 0))}
                    className="input-base py-1 pl-6 text-right"
                  />
                </div>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-ink-400">GST</span>
                <span className="font-semibold tabular text-ink-700">{money(tax)}</span>
              </div>
              <div className="flex items-center justify-between border-t border-surface-border pt-2">
                <span className="text-base font-bold text-ink-900">Total</span>
                <span className="text-xl font-extrabold tabular text-brand-800">
                  {money(total)}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 border-t border-surface-border p-4">
              <Button
                variant="outline"
                icon={<Pause size={15} />}
                disabled={cart.length === 0}
                onClick={() => {
                  holdSale({ customerId, items: cart, discount, cashier: 'Ankit Mehta' })
                  push('info', 'Bill held — resume from Held Bills')
                  clearBill()
                }}
              >
                Hold
              </Button>
              <Button icon={<CreditCard size={15} />} disabled={cart.length === 0} onClick={() => setPayOpen(true)}>
                Charge {money(total)}
              </Button>
            </div>
          </Card>
        </div>
      </div>

      {/* CART-2 */}
      {customer && (
        <Card padding="md" className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
            <User size={17} />
          </span>
          <div className="flex-1">
            <p className="text-sm font-bold text-ink-900">{customer.name}</p>
            <p className="text-xs text-ink-400">
              {customer.type === 'credit'
                ? `Credit balance ${money(customer.openingBalance)}`
                : 'Selected customer'}
            </p>
          </div>
          <Badge tone={customer.type === 'credit' ? 'gold' : 'green'}>{customer.type}</Badge>
        </Card>
      )}

      <QuickAddCustomer
        open={qaCustomer}
        onClose={() => setQaCustomer(false)}
        onSave={(c) => setCustomerId(c.id)}
      />

      <PaymentModal
        open={payOpen}
        total={total}
        customerName={customer?.name ?? ''}
        onClose={() => setPayOpen(false)}
        onComplete={(payments) => {
          completeSale({
            customerId,
            items: cart,
            discount,
            payments,
            cashier: 'Ankit Mehta',
          })
          const mode = settings.online ? 'saved' : 'queued offline'
          push('success', `Sale complete — invoice saved & ${mode}`)
          setPayOpen(false)
          clearBill()
        }}
      />
    </div>
  )
}

function PaymentModal({
  open,
  total,
  customerName,
  onClose,
  onComplete,
}: {
  open: boolean
  total: number
  customerName: string
  onClose: () => void
  onComplete: (payments: { method: PaymentMethod; amount: number }[]) => void
}) {
  const [method, setMethod] = useState<PaymentMethod>('cash')
  const [received, setReceived] = useState<number>(0)
  const [split, setSplit] = useState(false)
  const [splitMethod, setSplitMethod] = useState<PaymentMethod>('upi')
  const [splitAmount, setSplitAmount] = useState<number>(0)

  useEffect(() => {
    if (open) {
      setMethod('cash')
      setReceived(Math.ceil(total))
      setSplit(false)
      setSplitMethod('upi')
      setSplitAmount(0)
    }
  }, [open, total])

  const change = Math.max(0, received - total)
  const methods: { key: PaymentMethod; label: string }[] = [
    { key: 'cash', label: 'Cash' },
    { key: 'upi', label: 'UPI' },
    { key: 'card', label: 'Card' },
    { key: 'credit', label: 'Credit' },
  ]

  const complete = () => {
    if (split) {
      const cashAmt = Math.max(0, total - splitAmount)
      onComplete([
        { method: splitMethod, amount: splitAmount },
        { method: 'cash', amount: cashAmt },
      ])
    } else if (method === 'credit') {
      onComplete([{ method: 'credit', amount: total }])
    } else {
      onComplete([{ method, amount: total }])
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Take Payment"
      subtitle={`${customerName || 'Walk-in'} · ${money(total)}`}
      icon={<CreditCard size={18} />}
      size="sm"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="gold" onClick={complete} icon={<CreditCard size={15} />}>
            Complete Sale
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="grid grid-cols-4 gap-2">
          {methods.map((m) => (
            <button
              key={m.key}
              onClick={() => setMethod(m.key)}
              className={`rounded-lg border px-2 py-2.5 text-xs font-bold transition-colors ${
                method === m.key
                  ? 'border-brand-500 bg-brand-50 text-brand-800'
                  : 'border-surface-border text-ink-500 hover:border-brand-300'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        {method === 'credit' ? (
          <div className="rounded-lg border border-gold-300 bg-gold-100 p-3 text-sm">
            <p className="font-semibold text-gold-800">
              Record {money(total)} as credit for {customerName || 'customer'}
            </p>
            <p className="mt-0.5 text-xs text-gold-800/80">
              Added to customer outstanding. Prescription &amp; verification controls apply.
            </p>
          </div>
        ) : (
          <>
            <Field label="Amount received">
              <Input
                type="number"
                value={received || ''}
                onChange={(e) => setReceived(Math.max(0, parseFloat(e.target.value) || 0))}
                autoFocus
              />
            </Field>
            <div className="flex flex-wrap gap-2">
              {[Math.ceil(total), Math.ceil(total / 100) * 100 + 100, 500, 2000].map((v) => (
                <button
                  key={v}
                  onClick={() => setReceived(v)}
                  className="rounded-md border border-surface-border px-2.5 py-1 text-xs font-semibold text-ink-500 hover:border-brand-300 hover:text-brand-800"
                >
                  ₹{v.toLocaleString('en-IN')}
                </button>
              ))}
            </div>
            {change > 0 && (
              <div className="flex justify-between rounded-lg bg-surface-soft px-3 py-2 text-sm">
                <span className="text-ink-400">Change to return</span>
                <span className="font-bold tabular text-brand-800">{money(change)}</span>
              </div>
            )}
            <label className="flex items-center gap-2 text-xs font-semibold text-ink-500">
              <input
                type="checkbox"
                checked={split}
                onChange={(e) => setSplit(e.target.checked)}
                className="h-4 w-4 rounded border-surface-border text-brand-600"
              />
              Split payment
            </label>
            {split && (
              <div className="grid grid-cols-2 gap-2 rounded-lg border border-surface-border p-3">
                <Select
                  value={splitMethod}
                  onChange={(e) => setSplitMethod(e.target.value as PaymentMethod)}
                >
                  <option value="upi">UPI</option>
                  <option value="card">Card</option>
                  <option value="cash">Cash</option>
                </Select>
                <Input
                  type="number"
                  placeholder="Amount"
                  value={splitAmount || ''}
                  onChange={(e) => setSplitAmount(Math.max(0, parseFloat(e.target.value) || 0))}
                />
              </div>
            )}
          </>
        )}
      </div>
    </Modal>
  )
}

