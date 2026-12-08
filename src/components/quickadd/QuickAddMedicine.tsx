import { useEffect, useState } from 'react'
import { Pill } from 'lucide-react'
import { Modal } from '../ui/Modal'
import { Button } from '../ui/Button'
import { Field, Input, Select } from '../ui/Field'
import { useApp } from '../../data/store'
import { useToast } from '../ui/Toast'
import type { Medicine, ScheduleCategory } from '../../types'

export function QuickAddMedicine({
  open,
  onClose,
  onSave,
  defaultGstRate = 12,
}: {
  open: boolean
  onClose: () => void
  onSave: (medicine: Medicine) => void
  defaultGstRate?: number
}) {
  const { addMedicine, medicines } = useApp()
  const { push } = useToast()
  const [form, setForm] = useState({
    name: '',
    genericName: '',
    brand: '',
    manufacturer: '',
    strength: '',
    dosageForm: 'Tablet',
    packSize: '',
    barcode: '',
    hsn: '',
    gstRate: String(defaultGstRate),
    schedule: 'H' as ScheduleCategory,
    minStock: '10',
    maxStock: '100',
    rack: '',
  })
  const [error, setError] = useState('')

  useEffect(() => {
    if (open) {
      setForm({
        name: '',
        genericName: '',
        brand: '',
        manufacturer: '',
        strength: '',
        dosageForm: 'Tablet',
        packSize: '',
        barcode: '',
        hsn: '',
        gstRate: String(defaultGstRate),
        schedule: 'H',
        minStock: '10',
        maxStock: '100',
        rack: '',
      })
      setError('')
    }
  }, [open, defaultGstRate])

  const set = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }))

  const submit = () => {
    if (!form.name.trim()) {
      setError('Medicine name is required.')
      return
    }
    if (form.barcode && medicines.some((m) => m.barcode === form.barcode)) {
      setError('A medicine with this barcode already exists. Use the existing one.')
      return
    }
    const medicine = addMedicine({
      name: form.name.trim(),
      genericName: form.genericName.trim() || form.name.trim(),
      brand: form.brand.trim(),
      manufacturer: form.manufacturer.trim(),
      composition: form.genericName.trim(),
      strength: form.strength.trim(),
      dosageForm: form.dosageForm,
      packSize: form.packSize.trim(),
      barcode: form.barcode.trim(),
      hsn: form.hsn.trim() || '30049099',
      gstRate: parseFloat(form.gstRate) || 0,
      schedule: form.schedule,
      minStock: parseInt(form.minStock) || 0,
      maxStock: parseInt(form.maxStock) || 0,
      rack: form.rack.trim(),
      active: true,
    })
    push('success', `Medicine "${medicine.name}" added to master`)
    onSave(medicine)
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="New Medicine"
      subtitle="Adds to the master catalogue — enter batch details on the purchase line"
      icon={<Pill size={18} />}
      size="md"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={submit} icon={<Pill size={15} />}>
            Save Medicine
          </Button>
        </>
      }
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Field label="Product name" required error={error}>
            <Input
              autoFocus
              value={form.name}
              onChange={(e) => set('name', e.target.value)}
              placeholder="e.g. Dolo 650 Tablet"
            />
          </Field>
        </div>
        <Field label="Generic name">
          <Input value={form.genericName} onChange={(e) => set('genericName', e.target.value)} placeholder="e.g. Paracetamol" />
        </Field>
        <Field label="Brand">
          <Input value={form.brand} onChange={(e) => set('brand', e.target.value)} placeholder="e.g. Micro Labs" />
        </Field>
        <Field label="Manufacturer">
          <Input value={form.manufacturer} onChange={(e) => set('manufacturer', e.target.value)} placeholder="Company" />
        </Field>
        <Field label="Strength">
          <Input value={form.strength} onChange={(e) => set('strength', e.target.value)} placeholder="e.g. 650 mg" />
        </Field>
        <Field label="Dosage form">
          <Select value={form.dosageForm} onChange={(e) => set('dosageForm', e.target.value)}>
            <option>Tablet</option>
            <option>Capsule</option>
            <option>Syrup</option>
            <option>Ointment</option>
            <option>Injection</option>
            <option>Drops</option>
            <option>Suspension</option>
            <option>Inhaler</option>
          </Select>
        </Field>
        <Field label="Pack size">
          <Input value={form.packSize} onChange={(e) => set('packSize', e.target.value)} placeholder="e.g. Strip of 15" />
        </Field>
        <Field label="Barcode" hint="Scanned at POS">
          <Input value={form.barcode} onChange={(e) => set('barcode', e.target.value)} placeholder="e.g. 8901234500011" />
        </Field>
        <Field label="HSN">
          <Input value={form.hsn} onChange={(e) => set('hsn', e.target.value)} placeholder="30049099" />
        </Field>
        <Field label="GST rate (%)">
          <Select value={form.gstRate} onChange={(e) => set('gstRate', e.target.value)}>
            <option value="0">0%</option>
            <option value="5">5%</option>
            <option value="12">12%</option>
            <option value="18">18%</option>
            <option value="28">28%</option>
          </Select>
        </Field>
        <Field label="Schedule category">
          <Select value={form.schedule} onChange={(e) => set('schedule', e.target.value)}>
            <option value="H">Schedule H</option>
            <option value="H1">Schedule H1</option>
            <option value="X">Schedule X</option>
            <option value="G">Schedule G</option>
            <option value="S">Schedule S</option>
            <option value="OTC">OTC</option>
          </Select>
        </Field>
        <Field label="Min stock">
          <Input value={form.minStock} onChange={(e) => set('minStock', e.target.value)} inputMode="numeric" />
        </Field>
        <Field label="Max stock">
          <Input value={form.maxStock} onChange={(e) => set('maxStock', e.target.value)} inputMode="numeric" />
        </Field>
        <div className="sm:col-span-2">
          <Field label="Rack location" hint="Optional">
            <Input value={form.rack} onChange={(e) => set('rack', e.target.value)} placeholder="e.g. A1" />
          </Field>
        </div>
      </div>
    </Modal>
  )
}
