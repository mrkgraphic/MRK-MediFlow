import { useMemo, useState } from 'react'
import { ClipboardList, Search, ShieldCheck, CheckCircle2 } from 'lucide-react'
import { useApp } from '../data/store'
import { PageHeader } from '../components/ui/PageHeader'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { DataTable, type Column } from '../components/ui/DataTable'
import { useToast } from '../components/ui/Toast'
import { dateTimeFull } from '../lib/format'
import type { Prescription } from '../types'

export function Prescriptions() {
  const { prescriptions } = useApp()
  const { push } = useToast()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    return prescriptions.filter((p) => {
      if (status !== 'all' && p.status !== status) return false
      if (q && !`${p.patientName} ${p.doctor} ${p.patientMobile}`.toLowerCase().includes(q)) return false
      return true
    })
  }, [prescriptions, query, status])

  const cols: Column<Prescription>[] = [
    {
      key: 'patient',
      header: 'Patient',
      render: (p) => (
        <div>
          <p className="font-semibold text-ink-900">{p.patientName}</p>
          <p className="text-xs text-ink-400">{p.patientMobile || '—'}</p>
        </div>
      ),
    },
    {
      key: 'doctor',
      header: 'Prescriber',
      render: (p) => (
        <div>
          <p className="text-ink-700">{p.doctor}</p>
          <p className="text-[11px] text-ink-400">{p.doctorReg}</p>
        </div>
      ),
    },
    {
      key: 'items',
      header: 'Items',
      render: (p) => (
        <div className="flex max-w-[220px] flex-wrap gap-1">
          {p.items.map((i) => (
            <Badge key={i} tone="gray">{i}</Badge>
          ))}
        </div>
      ),
    },
    { key: 'date', header: 'Date', render: (p) => <span className="text-ink-400">{dateTimeFull(p.date)}</span> },
    { key: 'pharmacist', header: 'Pharmacist', render: (p) => <span className="text-ink-500">{p.pharmacist}</span> },
    {
      key: 'status',
      header: 'Status',
      render: (p) => (
        <Badge tone={p.status === 'dispensed' ? 'green' : p.status === 'verified' ? 'blue' : 'amber'}>
          {p.status}
        </Badge>
      ),
    },
    {
      key: 'action',
      header: '',
      align: 'right',
      render: (p) =>
        p.status === 'pending' ? (
          <Button
            size="sm"
            variant="soft"
            icon={<ShieldCheck size={13} />}
            onClick={() => push('success', `Prescription verified for ${p.patientName}`)}
          >
            Verify
          </Button>
        ) : (
          <Button
            size="sm"
            variant="ghost"
            icon={<CheckCircle2 size={13} />}
            onClick={() => push('info', 'Audit trail available for this prescription')}
          >
            Audit
          </Button>
        ),
    },
  ]

  return (
    <div>
      <PageHeader
        title="Prescriptions"
        subtitle="Pharmacist verification & dispensing workflow"
        actions={<Badge tone="gold">Secure access · audit trail</Badge>}
      />

      <Card padding="none">
        <div className="flex flex-wrap items-center gap-2 border-b border-surface-border p-4">
          <div className="relative min-w-[220px] flex-1">
            <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-300" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search patient, doctor…" className="input-base pl-9" />
          </div>
          <div className="flex gap-1 rounded-lg bg-surface-soft p-1">
            {[
              ['all', 'All'],
              ['pending', 'Pending'],
              ['verified', 'Verified'],
              ['dispensed', 'Dispensed'],
            ].map(([k, label]) => (
              <button
                key={k}
                onClick={() => setStatus(k)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  status === k ? 'bg-white text-brand-800 shadow-sm' : 'text-ink-400 hover:text-brand-700'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <DataTable columns={cols} rows={rows} rowKey={(p) => p.id} />
      </Card>
    </div>
  )
}
