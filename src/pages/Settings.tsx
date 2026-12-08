import { useState } from 'react'
import { Settings, Save, RefreshCw, Cloud, CloudOff, Wifi, KeyRound } from 'lucide-react'
import { useApp } from '../data/store'
import { PageHeader } from '../components/ui/PageHeader'
import { Button } from '../components/ui/Button'
import { Card, CardHeader } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Field, Input, Textarea } from '../components/ui/Field'
import { useToast } from '../components/ui/Toast'
import { relativeTime } from '../lib/format'
import { BrandLockup } from '../components/layout/BrandLogo'

const shortcuts = [
  ['F1', 'New Sale'],
  ['F2', 'Focus medicine search'],
  ['F3', 'Customer Quick Add'],
  ['F4', 'Payment'],
  ['F5', 'Hold bill'],
  ['F6', 'Resume bill'],
  ['F7', 'Purchase'],
  ['F8', 'Sales return'],
  ['F9', 'Print'],
  ['Esc', 'Close / cancel'],
]

export function SettingsPage() {
  const { settings, setOnline, runSync, pendingSyncCount, syncHistory } = useApp()
  const { push } = useToast()
  const [form, setForm] = useState({
    storeName: settings.storeName,
    storeAddress: settings.storeAddress,
    drugLicence: settings.drugLicence,
    pharmacist: settings.pharmacist,
    gstin: settings.gstin,
  })

  return (
    <div>
      <PageHeader title="Settings" subtitle="Store profile, compliance, connectivity & shortcuts" />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="space-y-4">
          <Card padding="md">
            <CardHeader title="Store Profile" subtitle="Pharmacy details on invoices" icon={<Settings size={18} />} />
            <div className="space-y-3">
              <Field label="Store name">
                <Input value={form.storeName} onChange={(e) => setForm((f) => ({ ...f, storeName: e.target.value }))} />
              </Field>
              <Field label="Store address">
                <Textarea value={form.storeAddress} onChange={(e) => setForm((f) => ({ ...f, storeAddress: e.target.value }))} />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Drug licence no">
                  <Input value={form.drugLicence} onChange={(e) => setForm((f) => ({ ...f, drugLicence: e.target.value }))} />
                </Field>
                <Field label="Registered pharmacist">
                  <Input value={form.pharmacist} onChange={(e) => setForm((f) => ({ ...f, pharmacist: e.target.value }))} />
                </Field>
              </div>
              <Field label="GSTIN">
                <Input value={form.gstin} onChange={(e) => setForm((f) => ({ ...f, gstin: e.target.value }))} />
              </Field>
              <Button icon={<Save size={15} />} onClick={() => push('success', 'Store settings saved')}>
                Save Settings
              </Button>
            </div>
          </Card>

          <Card padding="md">
            <CardHeader title="Keyboard Shortcuts" subtitle="Speed-first billing" icon={<KeyRound size={18} />} />
            <div className="grid grid-cols-2 gap-2">
              {shortcuts.map(([k, label]) => (
                <div key={k} className="flex items-center justify-between rounded-lg bg-surface-subtle px-3 py-1.5">
                  <span className="text-xs text-ink-500">{label}</span>
                  <kbd className="rounded border border-surface-border bg-white px-1.5 py-0.5 text-[10px] font-bold text-brand-800">
                    {k}
                  </kbd>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <Card padding="md" className="bg-brand-800 text-white">
            <div className="flex items-center justify-between">
              <BrandLockup compact />
              <Badge tone="gold">PWA · Offline-first</Badge>
            </div>
            <p className="mt-3 text-sm text-brand-100">
              MRK MediFlow runs locally and synchronizes with the server when connectivity
              returns. Queued transactions are never lost.
            </p>
          </Card>

          <Card padding="md">
            <CardHeader title="Synchronization" subtitle="Online / offline status" icon={<RefreshCw size={18} />} />
            <div className="flex items-center gap-3">
              <span
                className={`flex h-12 w-12 items-center justify-center rounded-xl ${
                  settings.online ? 'bg-brand-50 text-brand-700' : 'bg-amber-50 text-amber-600'
                }`}
              >
                {settings.online ? <Wifi size={22} /> : <CloudOff size={22} />}
              </span>
              <div className="flex-1">
                <p className="text-sm font-bold text-ink-900">
                  {settings.online ? 'Online — connected' : 'Offline — working locally'}
                </p>
                <p className="text-xs text-ink-400">
                  Last sync {relativeTime(settings.lastSync)} · {pendingSyncCount} pending
                </p>
              </div>
              <Button
                variant={settings.online ? 'outline' : 'primary'}
                size="sm"
                onClick={() => {
                  setOnline(!settings.online)
                  push('info', settings.online ? 'Switched to offline mode' : 'Back online')
                }}
              >
                {settings.online ? 'Go Offline' : 'Go Online'}
              </Button>
            </div>

            <div className="mt-4 flex items-center justify-between rounded-lg bg-gold-100 px-3 py-2">
              <span className="flex items-center gap-2 text-xs font-semibold text-gold-800">
                <Cloud size={15} /> {pendingSyncCount} transaction(s) waiting
              </span>
              <Button
                variant="gold"
                size="sm"
                icon={<RefreshCw size={13} />}
                onClick={() => {
                  runSync()
                  push('success', 'Sync complete')
                }}
                disabled={pendingSyncCount === 0}
              >
                Sync Now
              </Button>
            </div>

            {syncHistory.length > 0 && (
              <div className="mt-3 border-t border-surface-border pt-3">
                <p className="mb-2 text-xs font-bold uppercase tracking-wide text-ink-400">
                  Sync history
                </p>
                <div className="space-y-1.5">
                  {syncHistory.slice(0, 4).map((h) => (
                    <div key={h.id} className="flex justify-between text-xs">
                      <span className="text-ink-500">{relativeTime(h.at)}</span>
                      <span className="font-semibold text-brand-700">
                        {h.count} item(s) synced
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </Card>

          <Card padding="md">
            <CardHeader title="Compliance" subtitle="India-specific pharmacy controls" icon={<KeyRound size={18} />} />
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-ink-400">Drug licence</span>
                <span className="font-semibold text-ink-900">{form.drugLicence}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-400">Schedule X / H1 workflows</span>
                <Badge tone="green">Enabled</Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-400">Prescription verification</span>
                <Badge tone="green">Mandatory</Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-400">GST invoice fields</span>
                <Badge tone="gold">12% / 18%</Badge>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
