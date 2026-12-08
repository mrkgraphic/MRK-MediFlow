import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Search,
  Bell,
  HelpCircle,
  Wifi,
  WifiOff,
  RefreshCw,
  MapPin,
  ChevronDown,
  Boxes,
  CalendarClock,
  User,
} from 'lucide-react'
import { useApp } from '../../data/store'
import { Badge } from '../ui/Badge'
import { relativeTime, initials } from '../../lib/format'

export function Topbar() {
  const { medicines, settings, setOnline, runSync, pendingSyncCount, navigate, batches } =
    useApp()
  const [query, setQuery] = useState('')
  const [showNotif, setShowNotif] = useState(false)
  const [showProfile, setShowProfile] = useState(false)
  const searchRef = useRef<HTMLDivElement>(null)
  const notifRef = useRef<HTMLDivElement>(null)

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []
    return medicines
      .filter(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          m.barcode.includes(q) ||
          m.genericName.toLowerCase().includes(q),
      )
      .slice(0, 6)
  }, [query, medicines])

  const lowStock = batches.filter((b) => b.currentQty > 0 && b.currentQty <= 8).length
  const nearExpiry = batches.filter((b) => {
    const days = (new Date(b.expiryDate).getTime() - Date.now()) / 86400000
    return days > 0 && days <= 90
  }).length

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) setQuery('')
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setShowNotif(false)
      setShowProfile(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  return (
    <header className="flex h-16 items-center gap-3 border-b border-surface-border bg-white px-4">
      {/* Global search */}
      <div ref={searchRef} className="relative w-full max-w-md">
        <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-300" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search medicines, barcode, generic name…"
          className="input-base pl-9 pr-12"
        />
        <kbd className="absolute right-3 top-1/2 -translate-y-1/2 rounded border border-surface-border bg-surface-subtle px-1.5 py-0.5 text-[10px] font-semibold text-ink-300">
          ⌘K
        </kbd>
        {results.length > 0 && (
          <div className="absolute inset-x-0 top-full z-30 mt-1 overflow-hidden rounded-xl border border-surface-border bg-white shadow-card-hover">
            {results.map((m) => (
              <button
                key={m.id}
                onClick={() => {
                  navigate('medicines')
                  setQuery('')
                }}
                className="flex w-full items-center gap-3 px-3 py-2.5 text-left hover:bg-brand-50"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-md bg-brand-50 text-brand-700">
                  <Boxes size={15} />
                </span>
                <span className="flex-1">
                  <span className="block text-sm font-semibold text-ink-900">{m.name}</span>
                  <span className="block text-xs text-ink-400">
                    {m.genericName} · {m.strength} · {m.packSize}
                  </span>
                </span>
                <Badge tone="gray">{m.barcode}</Badge>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="ml-auto flex items-center gap-2">
        {/* Store */}
        <div className="hidden items-center gap-2 rounded-lg border border-surface-border px-3 py-1.5 lg:flex">
          <MapPin size={15} className="text-brand-600" />
          <div className="leading-tight">
            <p className="text-xs font-bold text-ink-900">{settings.storeName}</p>
            <p className="text-[10px] text-ink-400">Main Counter · Pune</p>
          </div>
        </div>

        {/* Online / Offline */}
        <button
          onClick={() => setOnline(!settings.online)}
          title="Toggle connectivity (demo)"
          className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ring-1 ring-inset transition-colors ${
            settings.online
              ? 'bg-brand-50 text-brand-800 ring-brand-200'
              : 'bg-amber-50 text-amber-700 ring-amber-200'
          }`}
        >
          {settings.online ? <Wifi size={14} /> : <WifiOff size={14} />}
          {settings.online ? 'Online' : 'Offline'}
        </button>

        {/* Sync */}
        <button
          onClick={runSync}
          disabled={pendingSyncCount === 0}
          className="relative flex items-center gap-1.5 rounded-full bg-gold-100 px-3 py-1.5 text-xs font-bold text-gold-800 ring-1 ring-inset ring-gold-300 transition-colors hover:bg-gold-200 disabled:opacity-50"
          title="Sync now"
        >
          <RefreshCw size={14} />
          Sync
          {pendingSyncCount > 0 && (
            <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-gold-600 px-1 text-[10px] font-bold text-white">
              {pendingSyncCount}
            </span>
          )}
        </button>

        {/* Notifications */}
        <div ref={notifRef} className="relative">
          <button
            onClick={() => setShowNotif((v) => !v)}
            className="relative flex h-9 w-9 items-center justify-center rounded-lg text-ink-400 transition-colors hover:bg-surface-soft hover:text-brand-800"
            aria-label="Notifications"
          >
            <Bell size={18} />
            {lowStock + nearExpiry + pendingSyncCount > 0 && (
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-gold-500" />
            )}
          </button>
          {showNotif && (
            <div className="absolute right-0 top-full z-30 mt-1 w-80 animate-fadeIn rounded-xl border border-surface-border bg-white shadow-card-hover">
              <div className="border-b border-surface-border px-4 py-3">
                <p className="text-sm font-bold text-ink-900">Notifications</p>
              </div>
              <div className="max-h-72 overflow-y-auto scroll-thin p-2">
                <NotificationRow
                  tone="gold"
                  icon={<Boxes size={15} />}
                  title={`${lowStock} item(s) low on stock`}
                  desc="Reorder to avoid stock-outs"
                />
                <NotificationRow
                  tone="amber"
                  icon={<CalendarClock size={15} />}
                  title={`${nearExpiry} batch(es) nearing expiry`}
                  desc="Within the configured alert window"
                />
                <NotificationRow
                  tone="gold"
                  icon={<RefreshCw size={15} />}
                  title={`${pendingSyncCount} transaction(s) pending sync`}
                  desc={`Last sync ${relativeTime(settings.lastSync)}`}
                />
                {pendingSyncCount === 0 && lowStock === 0 && nearExpiry === 0 && (
                  <p className="px-3 py-6 text-center text-sm text-ink-300">
                    You're all caught up 🎉
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        <button
          className="flex h-9 w-9 items-center justify-center rounded-lg text-ink-400 transition-colors hover:bg-surface-soft hover:text-brand-800"
          aria-label="Help"
          title="Keyboard shortcuts"
        >
          <HelpCircle size={18} />
        </button>

        {/* Profile */}
        <div className="relative">
          <button
            onClick={() => setShowProfile((v) => !v)}
            className="flex items-center gap-2 rounded-lg py-1 pl-1 pr-2 transition-colors hover:bg-surface-soft"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-800 text-xs font-bold text-white">
              {initials('Ankit Mehta')}
            </span>
            <span className="hidden text-left leading-tight sm:block">
              <span className="block text-xs font-bold text-ink-900">Ankit Mehta</span>
              <span className="block text-[10px] text-ink-400">Owner / Admin</span>
            </span>
            <ChevronDown size={14} className="text-ink-300" />
          </button>
          {showProfile && (
            <div className="absolute right-0 top-full z-30 mt-1 w-56 animate-fadeIn rounded-xl border border-surface-border bg-white p-2 shadow-card-hover">
              <div className="flex items-center gap-3 rounded-lg bg-brand-50 p-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-800 text-xs font-bold text-white">
                  {initials('Ankit Mehta')}
                </span>
                <div>
                  <p className="text-xs font-bold text-ink-900">Ankit Mehta</p>
                  <p className="text-[10px] text-ink-400">Owner / Admin</p>
                </div>
              </div>
              <div className="mt-1 flex items-center gap-2 px-2.5 py-2 text-xs text-ink-500">
                <User size={14} /> ankit@mrkmediflow.in
              </div>
              <button
                className="mt-1 w-full rounded-lg px-2.5 py-2 text-left text-xs font-semibold text-red-600 hover:bg-red-50"
                onClick={() => setShowProfile(false)}
              >
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

function NotificationRow({
  icon,
  title,
  desc,
  tone,
}: {
  icon: React.ReactNode
  title: string
  desc: string
  tone: 'gold' | 'amber'
}) {
  return (
    <div className="flex items-start gap-3 rounded-lg px-2.5 py-2 hover:bg-surface-subtle">
      <span
        className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
          tone === 'gold' ? 'bg-gold-100 text-gold-700' : 'bg-amber-50 text-amber-600'
        }`}
      >
        {icon}
      </span>
      <div>
        <p className="text-xs font-semibold text-ink-900">{title}</p>
        <p className="text-[11px] text-ink-400">{desc}</p>
      </div>
    </div>
  )
}
