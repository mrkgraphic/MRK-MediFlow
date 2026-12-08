import { useState } from 'react'
import { ShieldCheck, User, Plus, Search } from 'lucide-react'
import { useApp } from '../data/store'
import { PageHeader } from '../components/ui/PageHeader'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { useToast } from '../components/ui/Toast'
import { initials } from '../lib/format'

const roles = [
  { name: 'Owner / Admin', color: 'brand', perms: ['View', 'Create', 'Edit', 'Approve', 'Cancel', 'Return', 'Discount', 'Stock Adjust', 'Financial', 'Export', 'Users'] },
  { name: 'Pharmacist', color: 'green', perms: ['View', 'Create', 'Edit', 'Approve', 'Return', 'Stock Adjust'] },
  { name: 'Billing Operator', color: 'gold', perms: ['View', 'Create', 'Discount'] },
  { name: 'Stock Manager', color: 'green', perms: ['View', 'Create', 'Edit', 'Stock Adjust', 'Return'] },
  { name: 'Accountant', color: 'gold', perms: ['View', 'Create', 'Financial', 'Export'] },
  { name: 'Auditor (read-only)', color: 'gray', perms: ['View', 'Export'] },
]

const staff = [
  { name: 'Ankit Mehta', role: 'Owner / Admin' },
  { name: 'Priya Nair', role: 'Pharmacist' },
  { name: 'Rahul Joshi', role: 'Billing Operator' },
  { name: 'Sneha Kulkarni', role: 'Stock Manager' },
]

const toneMap: Record<string, 'green' | 'gold' | 'gray'> = {
  brand: 'green',
  green: 'green',
  gold: 'gold',
  gray: 'gray',
}

export function Staff() {
  const { push } = useToast()
  const [query, setQuery] = useState('')

  const filtered = staff.filter((s) => !query || s.name.toLowerCase().includes(query.toLowerCase()))

  return (
    <div>
      <PageHeader
        title="Staff & Permissions"
        subtitle="Granular role-based access control"
        actions={
          <Button icon={<Plus size={16} />} onClick={() => push('info', 'Invite a staff member')}>
            Add Staff
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card padding="none" className="lg:col-span-1">
          <div className="border-b border-surface-border p-4">
            <p className="text-sm font-bold text-ink-900">Team</p>
            <div className="relative mt-2">
              <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-300" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search staff…" className="input-base pl-8 py-1.5" />
            </div>
          </div>
          <div className="p-2">
            {filtered.map((s) => (
              <div key={s.name} className="flex items-center gap-3 rounded-lg px-3 py-2.5 hover:bg-surface-subtle">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-800 text-xs font-bold text-white">
                  {initials(s.name)}
                </span>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-ink-900">{s.name}</p>
                  <p className="text-xs text-ink-400">{s.role}</p>
                </div>
                <Badge tone="green">Active</Badge>
              </div>
            ))}
          </div>
        </Card>

        <div className="lg:col-span-2">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {roles.map((r) => (
              <Card key={r.name} padding="md">
                <div className="mb-3 flex items-center gap-2">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                    {r.name.includes('Auditor') ? <User size={17} /> : <ShieldCheck size={17} />}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-ink-900">{r.name}</p>
                    <p className="text-[11px] text-ink-400">{r.perms.length} permissions</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {r.perms.map((p) => (
                    <button
                      key={p}
                      onClick={() => push('info', `${p} permission is granted to ${r.name}`)}
                      className="rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-semibold text-brand-800 hover:bg-brand-100"
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
