import { useMemo, useState } from 'react'
import { Plus, Trash2, Truck, Pill, X, PackagePlus } from 'lucide-react'
import { useApp } from '../data/store'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Field, Input, Select } from '../components/ui/Field'
import { QuickAddSupplier } from '../components/quickadd/QuickAddSupplier'
import { QuickAddMedicine } from '../components/quickadd/QuickAddMedicine'
import { useToast } from '../components/ui/Toast'
import { money, todayISO, uid, addDaysISO } from '../lib/format'
import type { Medicine } from '../types'

interface Line {
  id: string
  medicineId: string
  batchNumber: string
  expiryDate: string
  qty: number
  freeQty: number
  rate: number
  mrp: number
  taxRate: number
}

export function PurchaseEntry({ onDone }: { onDone: () => void }) {
  const { suppliers, medicines, getMedicine, addPurchase, addMedicine } = useApp()
  const { push } = useToast()
  const [supplierId, setSupplierId] = useState('')
  const [invoiceNo, setInvoiceNo] = useState(`PO-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`)
  const [lines, setLines] = useState<Line[]>([
    { id: uid('pl'), medicineId: '', batchNumber: '', expiryDate: addDaysISO(365).slice(0, 10), qty: 1, freeQty: 0, rate: 0, mrp: 0, taxRate: 12 },
  ])
  const [qaSupplier, setQaSupplier] = useState(false)
  const [qaMedicine, setQaMedicine] = useState(false)

  const setLine = (id: string, patch: Partial<Line>) =>
    setLines((ls) => ls.map((l) => (l.id === id ? { ...l, ...patch } : l)))

  const onMedicinePick = (medicineId: string) => {
    const med = getMedicine(medicineId)
    if (!med) return
    const existing = lines.find((l) => l.medicineId === medicineId)
    if (existing) {
      push('info', `${med.name} is already on this invoice`)
      return
    }
    setLines((ls) => {
      // replace first empty line or append
      const idx = ls.findIndex((l) => !l.medicineId)
      const newLine: Line = {
        id: uid('pl'),
        medicineId,
        batchNumber: '',
        expiryDate: addDaysISO(365).slice(0, 10),
        qty: 1,
        freeQty: 0,
        rate: 0,
        mrp: 0,
        taxRate: med.gstRate,
      }
      if (idx >= 0) return ls.map((l, i) => (i === idx ? newLine : l))
      return [...ls, newLine]
    })
  }

  const subtotal = useMemo(() => lines.reduce((s, l) => s + l.qty * l.rate, 0), [lines])
  const tax = useMemo(
    () => lines.reduce((s, l) => s + (l.qty * l.rate * l.taxRate) / 100, 0),
    [lines],
  )
  const total = subtotal + tax

  const save = () => {
    if (!supplierId) {
      push('error', 'Select a supplier')
      return
    }
    const valid = lines.filter((l) => l.medicineId && l.batchNumber && l.qty > 0)
    if (valid.length === 0) {
      push('error', 'Add at least one medicine line with a batch number')
      return
    }
    addPurchase({
      supplierId,
      invoiceNo,
      items: valid.map((l) => ({
        id: l.id,
        medicineId: l.medicineId,
        name: getMedicine(l.medicineId)?.name ?? '',
        batchNumber: l.batchNumber,
        expiryDate: new Date(l.expiryDate).toISOString(),
        qty: l.qty,
        freeQty: l.freeQty,
        rate: l.rate,
        mrp: l.mrp,
        taxRate: l.taxRate,
        total: +(l.qty * l.rate).toFixed(2),
      })),
      createdBy: 'Ankit Mehta',
    })
    push('success', `Purchase ${invoiceNo} posted — stock updated`)
    onDone()
  }

  return (
    <Card padding="none" className="overflow-hidden">
      <div className="flex items-center justify-between border-b border-surface-border px-5 py-3">
        <div className="flex items-center gap-2">
          <PackagePlus size={17} className="text-brand-700" />
          <div>
            <p className="text-sm font-bold text-ink-900">Purchase Entry</p>
            <p className="text-xs text-ink-400">
              Post received goods to batch stock &amp; supplier ledger
            </p>
          </div>
        </div>
        <Button variant="ghost" size="sm" onClick={onDone} icon={<X size={15} />}>
          Close
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 p-5 lg:grid-cols-[1fr_260px]">
        {/* Left: details + lines */}
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex items-end gap-2">
              <div className="flex-1">
                <Field label="Supplier" required>
                  <Select value={supplierId} onChange={(e) => setSupplierId(e.target.value)}>
                    <option value="">Select supplier…</option>
                    {suppliers.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </Select>
                </Field>
              </div>
              <Button variant="soft" onClick={() => setQaSupplier(true)} icon={<Truck size={15} />} title="Quick add supplier">
                Add
              </Button>
            </div>
            <Field label="Supplier invoice no" required>
              <Input value={invoiceNo} onChange={(e) => setInvoiceNo(e.target.value)} />
            </Field>
          </div>

          <div className="overflow-x-auto scroll-thin rounded-lg border border-surface-border">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-surface-subtle text-[11px] uppercase tracking-wide text-ink-400">
                  <th className="px-3 py-2 text-left">Medicine</th>
                  <th className="px-2 py-2 text-left">Batch</th>
                  <th className="px-2 py-2 text-left">Expiry</th>
                  <th className="px-2 py-2 text-right">Qty</th>
                  <th className="px-2 py-2 text-right">Free</th>
                  <th className="px-2 py-2 text-right">Rate</th>
                  <th className="px-2 py-2 text-right">MRP</th>
                  <th className="px-2 py-2 text-right">Total</th>
                  <th className="px-2 py-2" />
                </tr>
              </thead>
              <tbody>
                {lines.map((l) => (
                  <tr key={l.id} className="border-t border-surface-border">
                    <td className="px-3 py-2">
                      <Select value={l.medicineId} onChange={(e) => onMedicinePick(e.target.value)}>
                        <option value="">Select…</option>
                        {medicines.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.name}
                          </option>
                        ))}
                      </Select>
                    </td>
                    <td className="px-2 py-2">
                      <Input value={l.batchNumber} onChange={(e) => setLine(l.id, { batchNumber: e.target.value })} placeholder="Batch" className="min-w-[90px] py-1.5" />
                    </td>
                    <td className="px-2 py-2">
                      <Input type="date" value={l.expiryDate} onChange={(e) => setLine(l.id, { expiryDate: e.target.value })} className="min-w-[130px] py-1.5" />
                    </td>
                    <td className="px-2 py-2">
                      <Input type="number" value={l.qty} onChange={(e) => setLine(l.id, { qty: Math.max(0, parseFloat(e.target.value) || 0) })} className="w-16 py-1.5 text-right" />
                    </td>
                    <td className="px-2 py-2">
                      <Input type="number" value={l.freeQty} onChange={(e) => setLine(l.id, { freeQty: Math.max(0, parseFloat(e.target.value) || 0) })} className="w-14 py-1.5 text-right" />
                    </td>
                    <td className="px-2 py-2">
                      <Input type="number" value={l.rate} onChange={(e) => setLine(l.id, { rate: Math.max(0, parseFloat(e.target.value) || 0) })} className="w-20 py-1.5 text-right" />
                    </td>
                    <td className="px-2 py-2">
                      <Input type="number" value={l.mrp} onChange={(e) => setLine(l.id, { mrp: Math.max(0, parseFloat(e.target.value) || 0) })} className="w-20 py-1.5 text-right" />
                    </td>
                    <td className="px-2 py-2 text-right font-bold tabular text-brand-800">
                      {money(l.qty * l.rate)}
                    </td>
                    <td className="px-2 py-2 text-right">
                      <button onClick={() => setLines((ls) => ls.filter((x) => x.id !== l.id))} className="rounded-md p-1.5 text-ink-300 hover:bg-red-50 hover:text-red-600" aria-label="Remove line">
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                setLines((ls) => [
                  ...ls,
                  { id: uid('pl'), medicineId: '', batchNumber: '', expiryDate: addDaysISO(365).slice(0, 10), qty: 1, freeQty: 0, rate: 0, mrp: 0, taxRate: 12 },
                ])
              }
              icon={<Plus size={14} />}
            >
              Add line
            </Button>
            <Button variant="soft" size="sm" onClick={() => setQaMedicine(true)} icon={<Pill size={14} />}>
              New Medicine
            </Button>
          </div>
        </div>

        {/* Right: totals */}
        <div className="space-y-3">
          <div className="rounded-xl bg-surface-subtle p-4">
            <p className="mb-3 text-xs font-bold uppercase tracking-wide text-ink-400">
              Invoice summary
            </p>
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between">
                <span className="text-ink-400">Subtotal</span>
                <span className="font-semibold tabular text-ink-900">{money(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-400">GST</span>
                <span className="font-semibold tabular text-ink-700">{money(tax)}</span>
              </div>
              <div className="flex justify-between border-t border-surface-border pt-2">
                <span className="font-bold text-ink-900">Total payable</span>
                <span className="text-lg font-extrabold tabular text-brand-800">{money(total)}</span>
              </div>
            </div>
          </div>
          <Button className="w-full" size="lg" onClick={save} icon={<PackagePlus size={17} />}>
            Post Purchase
          </Button>
        </div>
      </div>

      <QuickAddSupplier
        open={qaSupplier}
        onClose={() => setQaSupplier(false)}
        onSave={(s) => setSupplierId(s.id)}
      />
      <QuickAddMedicine
        open={qaMedicine}
        onClose={() => setQaMedicine(false)}
        onSave={(med: Medicine) => onMedicinePick(med.id)}
        defaultGstRate={12}
      />
    </Card>
  )
}
