import { useMemo, useState } from 'react'
import { Plus, Search, Receipt } from 'lucide-react'
import { useApp } from '../data/store'
import { PageHeader } from '../components/ui/PageHeader'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Badge, SyncBadge } from '../components/ui/Badge'
import { DataTable, type Column } from '../components/ui/DataTable'
import { Modal } from '../components/ui/Modal'
import { Field, Input, Select, Textarea } from '../components/ui/Field'
import { useToast } from '../components/ui/Toast'
import { money, dateTimeFull, todayISO } from '../lib/format'
import { expenseCategories } from '../data/seed'
import type { Expense } from '../types'

export function Expenses() {
  const { expenses, addExpense } = useApp()
  const { push } = useToast()
  const [query, setQuery] = useState('')
  const [showAdd, setShowAdd] = useState(false)
  const [form, setForm] = useState({ category: expenseCategories[0], payee: '', amount: '', note: '' })

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    return [...expenses]
      .sort((a, b) => b.date.localeCompare(a.date))
      .filter((e) => !q || `${e.payee} ${e.category}`.toLowerCase().includes(q))
  }, [expenses, query])

  const total = expenses.reduce((s, e) => s + e.amount, 0)

  const cols: Column<Expense>[] = [
    { key: 'category', header: 'Category', render: (e) => <Badge tone="gray">{e.category}</Badge> },
    { key: 'payee', header: 'Payee', render: (e) => <span className="font-semibold text-ink-900">{e.payee}</span> },
    { key: 'date', header: 'Date', render: (e) => <span className="text-ink-400">{dateTimeFull(e.date)}</span> },
    { key: 'note', header: 'Note', render: (e) => <span className="text-ink-500">{e.note}</span> },
    { key: 'amount', header: 'Amount', align: 'right', render: (e) => <span className="font-bold tabular text-gold-700">{money(e.amount)}</span> },
    { key: 'sync', header: 'Sync', render: (e) => <SyncBadge status={e.syncStatus} /> },
  ]

  const submit = () => {
    if (!form.payee || !form.amount) {
      push('error', 'Payee and amount are required')
      return
    }
    addExpense({
      category: form.category,
      payee: form.payee,
      amount: parseFloat(form.amount) || 0,
      date: todayISO(),
      note: form.note,
    })
    push('success', 'Expense recorded')
    setShowAdd(false)
    setForm({ category: expenseCategories[0], payee: '', amount: '', note: '' })
  }

  return (
    <div>
      <PageHeader
        title="Expenses"
        subtitle={`${expenses.length} entries · ${money(total)} total`}
        actions={
          <Button icon={<Plus size={16} />} onClick={() => setShowAdd(true)}>
            Add Expense
          </Button>
        }
      />

      <Card padding="none">
        <div className="flex items-center gap-2 border-b border-surface-border p-4">
          <div className="relative min-w-[220px] flex-1">
            <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-300" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search expenses…" className="input-base pl-9" />
          </div>
        </div>
        <DataTable columns={cols} rows={rows} rowKey={(e) => e.id} />
      </Card>

      <Modal
        open={showAdd}
        onClose={() => setShowAdd(false)}
        title="Add Expense"
        icon={<Receipt size={18} />}
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setShowAdd(false)}>Cancel</Button>
            <Button onClick={submit}>Save Expense</Button>
          </>
        }
      >
        <div className="space-y-3">
          <Field label="Category">
            <Select value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}>
              {expenseCategories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </Select>
          </Field>
          <Field label="Payee" required>
            <Input value={form.payee} onChange={(e) => setForm((f) => ({ ...f, payee: e.target.value }))} placeholder="e.g. Landlord" />
          </Field>
          <Field label="Amount (₹)" required>
            <Input type="number" value={form.amount} onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))} inputMode="decimal" />
          </Field>
          <Field label="Note">
            <Textarea value={form.note} onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))} placeholder="Optional description" />
          </Field>
        </div>
      </Modal>
    </div>
  )
}
