import { useEffect, useState } from 'react'
import { Truck } from 'lucide-react'
import { Modal } from '../ui/Modal'
import { Button } from '../ui/Button'
import { Field, Input, Select } from '../ui/Field'
import { useApp } from '../../data/store'
import { useToast } from '../ui/Toast'
import type { Supplier } from '../../types'

export function QuickAddSupplier({
  open,
  onClose,
  onSave,
}: {
  open: boolean
  onClose: () => void
  onSave: (supplier: Supplier) => void
}) {
  const { addSupplier, suppliers } = useApp()
  const { push } = useToast()
  const [name, setName] = useState('')
  const [mobile, setMobile] = useState('')
  const [contactPerson, setContactPerson] = useState('')
  const [gstin, setGstin] = useState('')
  const [paymentTerms, setPaymentTerms] = useState('Credit 30 days')
  const [error, setError] = useState('')

  useEffect(() => {
    if (open) {
      setName('')
      setMobile('')
      setContactPerson('')
      setGstin('')
      setPaymentTerms('Credit 30 days')
      setError('')
    }
  }, [open])

  const submit = () => {
    if (!name.trim()) {
      setError('Supplier name is required.')
      return
    }
    if (mobile && suppliers.some((s) => s.mobile === mobile && s.mobile)) {
      setError('A supplier with this mobile already exists.')
      return
    }
    const supplier = addSupplier({
      name: name.trim(),
      mobile: mobile.trim(),
      address: '',
      gstin: gstin.trim().toUpperCase(),
      drugLicence: '',
      contactPerson: contactPerson.trim(),
      paymentTerms,
      creditLimit: 0,
      openingBalance: 0,
    })
    push('success', `Supplier "${supplier.name}" added & selected`)
    onSave(supplier)
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Quick Add Supplier"
      subtitle="Save and automatically select in the current purchase"
      icon={<Truck size={18} />}
      size="sm"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={submit} icon={<Truck size={15} />}>
            Save & Select
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        <Field label="Supplier name" required error={error}>
          <Input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. MedPlus Distributors"
            onKeyDown={(e) => e.key === 'Enter' && submit()}
          />
        </Field>
        <Field label="Mobile">
          <Input
            value={mobile}
            onChange={(e) => setMobile(e.target.value.replace(/[^\d]/g, '').slice(0, 10))}
            placeholder="10-digit mobile"
            inputMode="numeric"
          />
        </Field>
        <Field label="Contact person">
          <Input
            value={contactPerson}
            onChange={(e) => setContactPerson(e.target.value)}
            placeholder="e.g. Rohit Sharma"
          />
        </Field>
        <Field label="GSTIN">
          <Input value={gstin} onChange={(e) => setGstin(e.target.value)} placeholder="15-character GSTIN" />
        </Field>
        <Field label="Payment terms">
          <Select value={paymentTerms} onChange={(e) => setPaymentTerms(e.target.value)}>
            <option>Credit 15 days</option>
            <option>Credit 30 days</option>
            <option>Credit 45 days</option>
            <option>Credit 60 days</option>
            <option>Cash on delivery</option>
          </Select>
        </Field>
      </div>
    </Modal>
  )
}
