import { useEffect, useState } from 'react'
import { UserPlus } from 'lucide-react'
import { Modal } from '../ui/Modal'
import { Button } from '../ui/Button'
import { Field, Input, Select } from '../ui/Field'
import { useApp } from '../../data/store'
import { useToast } from '../ui/Toast'
import type { Customer } from '../../types'

export function QuickAddCustomer({
  open,
  onClose,
  onSave,
}: {
  open: boolean
  onClose: () => void
  onSave: (customer: Customer) => void
}) {
  const { addCustomer, customers } = useApp()
  const { push } = useToast()
  const [name, setName] = useState('')
  const [mobile, setMobile] = useState('')
  const [address, setAddress] = useState('')
  const [type, setType] = useState<Customer['type']>('regular')
  const [error, setError] = useState('')

  useEffect(() => {
    if (open) {
      setName('')
      setMobile('')
      setAddress('')
      setType('regular')
      setError('')
    }
  }, [open])

  const submit = () => {
    if (!name.trim()) {
      setError('Customer name is required.')
      return
    }
    if (mobile && customers.some((c) => c.mobile === mobile && c.mobile)) {
      setError('A customer with this mobile number already exists.')
      return
    }
    const customer = addCustomer({
      name: name.trim(),
      mobile: mobile.trim(),
      address: address.trim(),
      type,
      openingBalance: 0,
    })
    push('success', `Customer "${customer.name}" added & selected`)
    onSave(customer)
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Quick Add Customer"
      subtitle="Save and automatically select in the current transaction"
      icon={<UserPlus size={18} />}
      size="sm"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={submit} icon={<UserPlus size={15} />}>
            Save & Select
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        <Field label="Customer name" required error={error}>
          <Input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Ramesh Kumar"
            onKeyDown={(e) => e.key === 'Enter' && submit()}
          />
        </Field>
        <Field label="Mobile number" hint="Used to find duplicates and for reminders">
          <Input
            value={mobile}
            onChange={(e) => setMobile(e.target.value.replace(/[^\d]/g, '').slice(0, 10))}
            placeholder="10-digit mobile"
            inputMode="numeric"
          />
        </Field>
        <Field label="Address" hint="Optional">
          <Input
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Street, area, city"
          />
        </Field>
        <Field label="Customer type">
          <Select value={type} onChange={(e) => setType(e.target.value as Customer['type'])}>
            <option value="walk_in">Walk-in</option>
            <option value="regular">Regular</option>
            <option value="credit">Credit</option>
            <option value="corporate">Corporate / Clinic</option>
          </Select>
        </Field>
      </div>
    </Modal>
  )
}
