import { useState } from 'react'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'
import { useApp } from '../../data/store'
import { Dashboard } from '../../pages/Dashboard'
import { POS } from '../../pages/POS'
import { Medicines } from '../../pages/Medicines'
import { Inventory } from '../../pages/Inventory'
import { Purchase } from '../../pages/Purchase'
import { Suppliers } from '../../pages/Suppliers'
import { Customers } from '../../pages/Customers'
import { Prescriptions } from '../../pages/Prescriptions'
import { Returns } from '../../pages/Returns'
import { Expiry } from '../../pages/Expiry'
import { Accounts } from '../../pages/Accounts'
import { Expenses } from '../../pages/Expenses'
import { Reports } from '../../pages/Reports'
import { Staff } from '../../pages/Staff'
import { SettingsPage } from '../../pages/Settings'
import { InstallPWA } from '../ui/InstallPWA'

export function AppShell() {
  const { page } = useApp()
  const [collapsed, setCollapsed] = useState(false)

  const renderPage = () => {
    switch (page) {
      case 'dashboard':
        return <Dashboard />
      case 'pos':
        return <POS />
      case 'medicines':
        return <Medicines />
      case 'inventory':
        return <Inventory />
      case 'purchase':
        return <Purchase />
      case 'suppliers':
        return <Suppliers />
      case 'customers':
        return <Customers />
      case 'prescriptions':
        return <Prescriptions />
      case 'returns':
        return <Returns />
      case 'expiry':
        return <Expiry />
      case 'accounts':
        return <Accounts />
      case 'expenses':
        return <Expenses />
      case 'reports':
        return <Reports />
      case 'staff':
        return <Staff />
      case 'settings':
        return <SettingsPage />
      default:
        return <Dashboard />
    }
  }

  return (
    <div className="flex h-screen overflow-hidden bg-surface-subtle">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((v) => !v)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />
        <InstallPWA />
        <main className="scroll-thin flex-1 overflow-y-auto px-6 py-6">
          <div key={page} className="animate-fadeIn mx-auto w-full max-w-[1400px]">
            {renderPage()}
          </div>
        </main>
      </div>
    </div>
  )
}
