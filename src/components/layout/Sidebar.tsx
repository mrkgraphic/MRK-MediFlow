import { useState } from 'react'
import {
  LayoutDashboard,
  ShoppingCart,
  Pill,
  Boxes,
  PackagePlus,
  Truck,
  Users,
  ClipboardList,
  RotateCcw,
  CalendarClock,
  Wallet,
  Receipt,
  BarChart3,
  ShieldCheck,
  Settings,
  ChevronLeft,
  ChevronRight,
  Cloud,
  CloudOff,
} from 'lucide-react'
import type { PageKey } from '../../types'
import { useApp } from '../../data/store'
import { BrandLockup } from './BrandLogo'

interface NavItem {
  key: PageKey
  label: string
  icon: typeof LayoutDashboard
  badge?: number
}

export function Sidebar({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  const { page, navigate, pendingSyncCount, settings } = useApp()

  const main: NavItem[] = [
    { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { key: 'pos', label: 'Sales / POS', icon: ShoppingCart },
    { key: 'medicines', label: 'Medicine Master', icon: Pill },
    { key: 'inventory', label: 'Inventory / Stock', icon: Boxes },
    { key: 'purchase', label: 'Purchase', icon: PackagePlus },
  ]
  const people: NavItem[] = [
    { key: 'suppliers', label: 'Suppliers', icon: Truck },
    { key: 'customers', label: 'Customers', icon: Users },
    { key: 'prescriptions', label: 'Prescriptions', icon: ClipboardList },
  ]
  const ops: NavItem[] = [
    { key: 'returns', label: 'Returns', icon: RotateCcw },
    { key: 'expiry', label: 'Expiry & Recall', icon: CalendarClock },
    { key: 'accounts', label: 'Accounts & Payments', icon: Wallet },
    { key: 'expenses', label: 'Expenses', icon: Receipt },
  ]
  const insight: NavItem[] = [
    { key: 'reports', label: 'Reports', icon: BarChart3 },
    { key: 'staff', label: 'Staff & Permissions', icon: ShieldCheck },
    { key: 'settings', label: 'Settings', icon: Settings },
  ]

  const renderItem = (item: NavItem) => {
    const active = page === item.key
    const Icon = item.icon
    return (
      <button
        key={item.key}
        onClick={() => navigate(item.key)}
        title={collapsed ? item.label : undefined}
        className={`group flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
          active
            ? 'bg-brand-50 text-brand-800'
            : 'text-ink-400 hover:bg-surface-soft hover:text-brand-800'
        } ${collapsed ? 'justify-center px-2' : ''}`}
      >
        <span
          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md transition-colors ${
            active ? 'bg-brand-800 text-white' : 'text-ink-400 group-hover:text-brand-700'
          }`}
        >
          <Icon size={17} />
        </span>
        {!collapsed && <span className="flex-1 text-left">{item.label}</span>}
        {!collapsed && item.key === 'pos' && pendingSyncCount > 0 && (
          <span className="rounded-full bg-gold-100 px-1.5 py-0.5 text-[10px] font-bold text-gold-800">
            {pendingSyncCount}
          </span>
        )}
      </button>
    )
  }

  const group = (label: string, items: NavItem[]) => (
    <div className="mb-1">
      {!collapsed && (
        <p className="mb-1 px-3 text-[10px] font-bold uppercase tracking-wider text-ink-300">
          {label}
        </p>
      )}
      <div className="space-y-0.5">{items.map(renderItem)}</div>
    </div>
  )

  return (
    <aside
      className={`flex h-full flex-col border-r border-surface-border bg-white transition-all duration-200 ${
        collapsed ? 'w-[68px]' : 'w-[240px]'
      }`}
    >
      <div className={`flex h-16 items-center border-b border-surface-border ${collapsed ? 'justify-center px-2' : 'px-4'}`}>
        <BrandLockup compact={collapsed} />
      </div>

      <nav className="scroll-thin flex-1 overflow-y-auto px-2 py-3">
        {group('Operations', main)}
        {group('Partners', people)}
        {group('Finance', ops)}
        {group('Insights', insight)}
      </nav>

      <div className="border-t border-surface-border p-2">
        <div
          className={`mb-2 flex items-center gap-2 rounded-lg px-2 py-2 ${
            settings.online ? 'bg-brand-50 text-brand-800' : 'bg-amber-50 text-amber-700'
          }`}
        >
          {settings.online ? <Cloud size={16} /> : <CloudOff size={16} />}
          {!collapsed && (
            <span className="text-xs font-semibold">
              {settings.online ? 'Online — synced' : 'Offline mode'}
            </span>
          )}
        </div>
        <button
          onClick={onToggle}
          className="flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-ink-400 transition-colors hover:bg-surface-soft hover:text-brand-800"
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          {!collapsed && 'Collapse'}
        </button>
      </div>
    </aside>
  )
}
