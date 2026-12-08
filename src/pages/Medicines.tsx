import { useMemo, useState } from 'react'
import { Plus, Pencil, Search } from 'lucide-react'
import { useApp } from '../data/store'
import { PageHeader } from '../components/ui/PageHeader'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { DataTable, type Column } from '../components/ui/DataTable'
import { Modal } from '../components/ui/Modal'
import { Field, Input, Select } from '../components/ui/Field'
import { QuickAddMedicine } from '../components/quickadd/QuickAddMedicine'
import { money } from '../lib/format'
import type { Medicine, ScheduleCategory } from '../types'

export function Medicines() {
  const { medicines, batches, updateMedicine, stockOf } = useApp()
  const [query, setQuery] = useState('')
  const [schedule, setSchedule] = useState('all')
  const [status, setStatus] = useState('all')
  const [showNew, setShowNew] = useState(false)
  const [editing, setEditing] = useState<Medicine | null>(null)

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    return medicines.filter((m) => {
      if (q && !`${m.name} ${m.genericName} ${m.brand} ${m.barcode}`.toLowerCase().includes(q))
        return false
      if (schedule !== 'all' && m.schedule !== schedule) return false
      if (status === 'active' && !m.active) return false
      if (status === 'inactive' && m.active) return false
      return true
    })
  }, [medicines, query, schedule, status])

  const cols: Column<Medicine>[] = [
    {
      key: 'name',
      header: 'Medicine',
      render: (m) => (
        <div>
          <p className="font-semibold text-ink-900">{m.name}</p>
          <p className="text-xs text-ink-400">
            {m.genericName} · {m.strength}
          </p>
        </div>
      ),
    },
    { key: 'brand', header: 'Brand', render: (m) => <span className="text-ink-500">{m.brand}</span> },
    { key: 'pack', header: 'Pack', render: (m) => <span className="text-ink-500">{m.packSize}</span> },
    {
      key: 'schedule',
      header: 'Schedule',
      render: (m) => (
        <Badge tone={m.schedule === 'X' || m.schedule === 'H1' ? 'red' : m.schedule === 'H' ? 'amber' : 'green'}>
          {m.schedule === 'H' ? 'H' : m.schedule}
        </Badge>
      ),
    },
    {
      key: 'gst',
      header: 'GST',
      align: 'right',
      render: (m) => <span className="tabular text-ink-500">{m.gstRate}%</span>,
    },
    { key: 'rack', header: 'Rack', render: (m) => <span className="text-ink-500">{m.rack || '—'}</span> },
    {
      key: 'stock',
      header: 'Stock',
      align: 'right',
      render: (m) => {
        const s = stockOf(m.id)
        return <Badge tone={s === 0 ? 'red' : s <= m.minStock ? 'amber' : 'green'}>{s}</Badge>
      },
    },
    {
      key: 'mrp',
      header: 'MRP',
      align: 'right',
      render: (m) => {
        const b = batches.find((x) => x.medicineId === m.id)
        return <span className="font-bold tabular text-brand-800">{money(b?.mrp ?? 0)}</span>
      },
    },
    {
      key: 'status',
      header: 'Status',
      render: (m) => (
        <Badge tone={m.active ? 'green' : 'gray'}>{m.active ? 'Active' : 'Inactive'}</Badge>
      ),
    },
    {
      key: 'actions',
      header: '',
      align: 'right',
      render: (m) => (
        <button
          onClick={(e) => {
            e.stopPropagation()
            setEditing(m)
          }}
          className="rounded-md p-1.5 text-ink-300 transition-colors hover:bg-brand-50 hover:text-brand-700"
          aria-label="Edit"
        >
          <Pencil size={15} />
        </button>
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title="Medicine Master"
        subtitle={`${medicines.length} products in catalogue`}
        actions={
          <Button icon={<Plus size={16} />} onClick={() => setShowNew(true)}>
            Add Medicine
          </Button>
        }
      />

      <Card padding="none">
        <div className="flex flex-wrap items-center gap-2 border-b border-surface-border p-4">
          <div className="relative min-w-[220px] flex-1">
            <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-300" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name, generic, brand or barcode…"
              className="input-base pl-9"
            />
          </div>
          <Select value={schedule} onChange={(e) => setSchedule(e.target.value)} className="w-36">
            <option value="all">All schedules</option>
            <option value="H">Schedule H</option>
            <option value="H1">Schedule H1</option>
            <option value="X">Schedule X</option>
            <option value="G">Schedule G</option>
            <option value="OTC">OTC</option>
          </Select>
          <Select value={status} onChange={(e) => setStatus(e.target.value)} className="w-32">
            <option value="all">All status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </Select>
        </div>
        <DataTable columns={cols} rows={rows} rowKey={(m) => m.id} />
      </Card>

      <QuickAddMedicine
        open={showNew}
        onClose={() => setShowNew(false)}
        onSave={() => {}}
        defaultGstRate={12}
      />

      {editing && (
        <MedicineEditor
          medicine={editing}
          onClose={() => setEditing(null)}
          onSave={(id, data) => {
            updateMedicine(id, data)
            setEditing(null)
          }}
        />
      )}
    </div>
  )
}

function MedicineEditor({
  medicine,
  onClose,
  onSave,
}: {
  medicine: Medicine
  onClose: () => void
  onSave: (id: string, data: Partial<Medicine>) => void
}) {
  const [f, setF] = useState({
    name: medicine.name,
    genericName: medicine.genericName,
    brand: medicine.brand,
    manufacturer: medicine.manufacturer,
    strength: medicine.strength,
    packSize: medicine.packSize,
    barcode: medicine.barcode,
    hsn: medicine.hsn,
    gstRate: String(medicine.gstRate),
    schedule: medicine.schedule,
    minStock: String(medicine.minStock),
    maxStock: String(medicine.maxStock),
    rack: medicine.rack,
    active: medicine.active,
  })
  const set = (k: keyof typeof f, v: string | boolean) => setF((x) => ({ ...x, [k]: v }))

  return (
    <Modal
      open
      onClose={onClose}
      title="Edit Medicine"
      subtitle={medicine.name}
      icon={<Pencil size={18} />}
      size="md"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={() =>
              onSave(medicine.id, {
                name: f.name,
                genericName: f.genericName,
                brand: f.brand,
                manufacturer: f.manufacturer,
                strength: f.strength,
                packSize: f.packSize,
                barcode: f.barcode,
                hsn: f.hsn,
                gstRate: parseFloat(f.gstRate) || 0,
                schedule: f.schedule as ScheduleCategory,
                minStock: parseInt(f.minStock) || 0,
                maxStock: parseInt(f.maxStock) || 0,
                rack: f.rack,
                active: f.active,
              })
            }
          >
            Save Changes
          </Button>
        </>
      }
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Field label="Product name" required>
            <Input value={f.name} onChange={(e) => set('name', e.target.value)} />
          </Field>
        </div>
        <Field label="Generic name">
          <Input value={f.genericName} onChange={(e) => set('genericName', e.target.value)} />
        </Field>
        <Field label="Brand">
          <Input value={f.brand} onChange={(e) => set('brand', e.target.value)} />
        </Field>
        <Field label="Manufacturer">
          <Input value={f.manufacturer} onChange={(e) => set('manufacturer', e.target.value)} />
        </Field>
        <Field label="Strength">
          <Input value={f.strength} onChange={(e) => set('strength', e.target.value)} />
        </Field>
        <Field label="Pack size">
          <Input value={f.packSize} onChange={(e) => set('packSize', e.target.value)} />
        </Field>
        <Field label="Barcode">
          <Input value={f.barcode} onChange={(e) => set('barcode', e.target.value)} />
        </Field>
        <Field label="HSN">
          <Input value={f.hsn} onChange={(e) => set('hsn', e.target.value)} />
        </Field>
        <Field label="GST rate (%)">
          <Select value={f.gstRate} onChange={(e) => set('gstRate', e.target.value)}>
            <option value="0">0%</option>
            <option value="5">5%</option>
            <option value="12">12%</option>
            <option value="18">18%</option>
            <option value="28">28%</option>
          </Select>
        </Field>
        <Field label="Schedule">
          <Select value={f.schedule} onChange={(e) => set('schedule', e.target.value)}>
            <option value="H">Schedule H</option>
            <option value="H1">Schedule H1</option>
            <option value="X">Schedule X</option>
            <option value="G">Schedule G</option>
            <option value="OTC">OTC</option>
          </Select>
        </Field>
        <Field label="Min stock">
          <Input value={f.minStock} onChange={(e) => set('minStock', e.target.value)} inputMode="numeric" />
        </Field>
        <Field label="Max stock">
          <Input value={f.maxStock} onChange={(e) => set('maxStock', e.target.value)} inputMode="numeric" />
        </Field>
        <Field label="Rack">
          <Input value={f.rack} onChange={(e) => set('rack', e.target.value)} />
        </Field>
        <label className="flex items-center gap-2 text-sm font-semibold text-ink-700">
          <input
            type="checkbox"
            checked={f.active}
            onChange={(e) => set('active', e.target.checked)}
            className="h-4 w-4 rounded border-surface-border text-brand-600"
          />
          Active (available for sale)
        </label>
      </div>
    </Modal>
  )
}
