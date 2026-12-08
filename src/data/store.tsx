// ---------------------------------------------------------------------------
// MRK MediFlow — Application store (client-side repository + localStorage)
// This is the data layer. It can later be swapped for the Laravel REST API
// without changing component contracts.
// ---------------------------------------------------------------------------
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type {
  Medicine,
  Batch,
  Customer,
  Supplier,
  Sale,
  Purchase,
  Expense,
  Prescription,
  Settings,
  SyncStatus,
  PageKey,
  SaleItem,
} from '../types'
import {
  seedMedicines,
  seedBatches,
  seedCustomers,
  seedSuppliers,
  seedSales,
  seedPurchases,
  seedExpenses,
  seedPrescriptions,
  seedSettings,
} from './seed'
import { todayISO, uuid } from '../lib/format'

const STORAGE_KEY = 'mrk-mediflow-v1'

interface PersistedState {
  medicines: Medicine[]
  batches: Batch[]
  customers: Customer[]
  suppliers: Supplier[]
  sales: Sale[]
  purchases: Purchase[]
  expenses: Expense[]
  prescriptions: Prescription[]
  settings: Settings
}

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw) as PersistedState
  } catch {
    /* ignore corrupt storage */
  }
  return {
    medicines: seedMedicines,
    batches: seedBatches,
    customers: seedCustomers,
    suppliers: seedSuppliers,
    sales: seedSales,
    purchases: seedPurchases,
    expenses: seedExpenses,
    prescriptions: seedPrescriptions,
    settings: seedSettings,
  }
}

interface AppContextValue extends PersistedState {
  page: PageKey
  navigate: (page: PageKey) => void

  // lookups
  getMedicine: (id: string) => Medicine | undefined
  getCustomer: (id: string) => Customer | undefined
  getSupplier: (id: string) => Supplier | undefined
  batchesFor: (medicineId: string) => Batch[]
  stockOf: (medicineId: string) => number

  // master data
  addCustomer: (data: Omit<Customer, 'id' | 'createdAt'>) => Customer
  addSupplier: (data: Omit<Supplier, 'id' | 'createdAt'>) => Supplier
  addMedicine: (data: Omit<Medicine, 'id' | 'createdAt'>) => Medicine
  updateMedicine: (id: string, data: Partial<Medicine>) => void

  // transactions
  completeSale: (payload: {
    customerId: string
    items: SaleItem[]
    discount: number
    payments: Sale['payments']
    cashier: string
  }) => Sale
  holdSale: (payload: {
    customerId: string
    items: SaleItem[]
    discount: number
    cashier: string
  }) => void
  addPurchase: (payload: {
    supplierId: string
    invoiceNo: string
    items: Purchase['items']
    createdBy: string
  }) => Purchase
  addExpense: (payload: Omit<Expense, 'id' | 'uuid' | 'syncStatus'>) => Expense

  // sync simulation
  setOnline: (online: boolean) => void
  runSync: () => void
  pendingSyncCount: number
  syncHistory: { id: string; at: string; count: number; ok: boolean }[]
}

const AppContext = createContext<AppContextValue | null>(null)

const nextInvoice = (sales: Sale[]) => {
  const max = sales.reduce((m, s) => {
    const n = parseInt(s.invoiceNo.split('-')[2] || '0', 10)
    return Number.isNaN(n) ? m : Math.max(m, n)
  }, 1000)
  return `INV-${new Date().getFullYear()}-${max + 1}`
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedState>(loadState)
  const [page, setPage] = useState<PageKey>('dashboard')
  const [syncHistory, setSyncHistory] = useState<
    { id: string; at: string; count: number; ok: boolean }[]
  >([])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      /* storage full */
    }
  }, [state])

  // Reflect real browser connectivity (online/offline) in the indicator.
  // The top-bar manual toggle still works; real network events override it.
  useEffect(() => {
    const update = () => {
      const online = typeof navigator !== 'undefined' ? navigator.onLine : true
      setState((s) => ({ ...s, settings: { ...s.settings, online } }))
    }
    update()
    window.addEventListener('online', update)
    window.addEventListener('offline', update)
    return () => {
      window.removeEventListener('online', update)
      window.removeEventListener('offline', update)
    }
  }, [])

  const pendingSyncCount = useMemo(() => {
    const sales = state.sales.filter((s) => s.syncStatus !== 'synced').length
    const pur = state.purchases.filter((p) => p.syncStatus !== 'synced').length
    const exp = state.expenses.filter((e) => e.syncStatus !== 'synced').length
    return sales + pur + exp
  }, [state])

  const value = useMemo<AppContextValue>(() => {
    const getMedicine = (id: string) => state.medicines.find((m) => m.id === id)
    const getCustomer = (id: string) => state.customers.find((c) => c.id === id)
    const getSupplier = (id: string) => state.suppliers.find((s) => s.id === id)
    const batchesFor = (medicineId: string) =>
      state.batches.filter((b) => b.medicineId === medicineId)
    const stockOf = (medicineId: string) =>
      state.batches
        .filter((b) => b.medicineId === medicineId)
        .reduce((sum, b) => sum + b.currentQty, 0)

    return {
      ...state,
      page,
      navigate: setPage,
      getMedicine,
      getCustomer,
      getSupplier,
      batchesFor,
      stockOf,

      addCustomer: (data) => {
        const customer: Customer = {
          ...data,
          id: `cus_${Date.now().toString(36)}`,
          createdAt: todayISO(),
        }
        setState((s) => ({ ...s, customers: [...s.customers, customer] }))
        return customer
      },

      addSupplier: (data) => {
        const supplier: Supplier = {
          ...data,
          id: `sup_${Date.now().toString(36)}`,
          createdAt: todayISO(),
        }
        setState((s) => ({ ...s, suppliers: [...s.suppliers, supplier] }))
        return supplier
      },

      addMedicine: (data) => {
        const medicine: Medicine = {
          ...data,
          id: `med_${Date.now().toString(36)}`,
          createdAt: todayISO(),
        }
        setState((s) => ({ ...s, medicines: [...s.medicines, medicine] }))
        return medicine
      },

      updateMedicine: (id, data) => {
        setState((s) => ({
          ...s,
          medicines: s.medicines.map((m) => (m.id === id ? { ...m, ...data } : m)),
        }))
      },

      completeSale: (payload) => {
        const subtotal = +payload.items.reduce((s, i) => s + i.total, 0).toFixed(2)
        const tax = +payload.items
          .reduce((s, i) => s + (i.total * i.taxRate) / 100, 0)
          .toFixed(2)
        const sale: Sale = {
          id: `sal_${Date.now().toString(36)}`,
          uuid: uuid(),
          invoiceNo: nextInvoice(state.sales),
          customerId: payload.customerId,
          date: todayISO(),
          items: payload.items,
          subtotal,
          discount: payload.discount,
          tax,
          total: +(subtotal - payload.discount + tax).toFixed(2),
          cost: +payload.items
            .reduce((s, i) => s + i.qty * 0.62 * i.rate, 0)
            .toFixed(2),
          payments: payload.payments,
          status: 'completed',
          syncStatus: state.settings.online ? 'synced' : 'pending',
          cashier: payload.cashier,
        }
        setState((s) => ({
          ...s,
          sales: [sale, ...s.sales],
          batches: s.batches.map((b) => {
            const item = payload.items.find((i) => i.batchId === b.id)
            if (!item) return b
            return { ...b, currentQty: Math.max(0, b.currentQty - item.qty) }
          }),
        }))
        return sale
      },

      holdSale: (payload) => {
        const sale: Sale = {
          id: `sal_${Date.now().toString(36)}`,
          uuid: uuid(),
          invoiceNo: 'HOLD',
          customerId: payload.customerId,
          date: todayISO(),
          items: payload.items,
          subtotal: +payload.items.reduce((s, i) => s + i.total, 0).toFixed(2),
          discount: payload.discount,
          tax: 0,
          total: +payload.items.reduce((s, i) => s + i.total, 0).toFixed(2),
          cost: 0,
          payments: [],
          status: 'held',
          syncStatus: 'synced',
          cashier: payload.cashier,
        }
        setState((s) => ({ ...s, sales: [sale, ...s.sales] }))
      },

      addPurchase: (payload) => {
        const subtotal = +payload.items.reduce((s, i) => s + i.total, 0).toFixed(2)
        const tax = +payload.items
          .reduce((s, i) => s + (i.total * i.taxRate) / 100, 0)
          .toFixed(2)
        const purchase: Purchase = {
          id: `pur_${Date.now().toString(36)}`,
          uuid: uuid(),
          invoiceNo: payload.invoiceNo,
          supplierId: payload.supplierId,
          date: todayISO(),
          items: payload.items,
          subtotal,
          tax,
          total: +(subtotal + tax).toFixed(2),
          status: 'received',
          syncStatus: state.settings.online ? 'synced' : 'pending',
          createdBy: payload.createdBy,
        }
        setState((s) => ({
          ...s,
          purchases: [purchase, ...s.purchases],
          batches: [
            ...s.batches,
            ...payload.items.map(
              (it): Batch => ({
                id: `bat_${Date.now().toString(36)}${Math.random()
                  .toString(36)
                  .slice(2, 5)}`,
                medicineId: it.medicineId,
                batchNumber: it.batchNumber,
                expiryDate: it.expiryDate,
                purchasePrice: it.rate,
                mrp: it.mrp,
                sellingPrice: it.mrp,
                receivedQty: it.qty,
                freeQty: it.freeQty,
                currentQty: it.qty + it.freeQty,
                supplierId: payload.supplierId,
                purchaseRef: payload.invoiceNo,
                status: 'in_stock',
              }),
            ),
          ],
        }))
        return purchase
      },

      addExpense: (data) => {
        const expense: Expense = {
          ...data,
          id: `exp_${Date.now().toString(36)}`,
          uuid: uuid(),
          syncStatus: state.settings.online ? 'synced' : 'pending',
        }
        setState((s) => ({ ...s, expenses: [expense, ...s.expenses] }))
        return expense
      },

      setOnline: (online) => {
        setState((s) => ({
          ...s,
          settings: { ...s.settings, online },
        }))
      },

      runSync: () => {
        const count = pendingSyncCount
        if (count > 0) {
          setState((s) => ({
            ...s,
            sales: s.sales.map((sale) =>
              sale.syncStatus !== 'synced'
                ? { ...sale, syncStatus: 'synced' as SyncStatus }
                : sale,
            ),
            purchases: s.purchases.map((p) =>
              p.syncStatus !== 'synced'
                ? { ...p, syncStatus: 'synced' as SyncStatus }
                : p,
            ),
            expenses: s.expenses.map((e) =>
              e.syncStatus !== 'synced'
                ? { ...e, syncStatus: 'synced' as SyncStatus }
                : e,
            ),
            settings: { ...s.settings, lastSync: todayISO(), pendingCount: 0 },
          }))
        }
        setSyncHistory((h) => [
          { id: uuid(), at: todayISO(), count, ok: true },
          ...h.slice(0, 12),
        ])
      },

      pendingSyncCount,
      syncHistory,
    }
  }, [state, page, pendingSyncCount, syncHistory])

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}

