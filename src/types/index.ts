// ---------------------------------------------------------------------------
// MRK MediFlow — Domain model types
// ---------------------------------------------------------------------------

export type SyncStatus = 'synced' | 'pending' | 'syncing' | 'failed' | 'needs_review'

export type StockStatus = 'in_stock' | 'low_stock' | 'out_of_stock' | 'expired' | 'quarantined' | 'near_expiry'

export type ScheduleCategory = 'H' | 'H1' | 'X' | 'G' | 'OTC' | 'S'

export interface Medicine {
  id: string
  name: string
  genericName: string
  brand: string
  manufacturer: string
  composition: string
  strength: string
  dosageForm: string
  packSize: string
  barcode: string
  hsn: string
  gstRate: number
  schedule: ScheduleCategory
  minStock: number
  maxStock: number
  rack: string
  active: boolean
  createdAt: string
}

export interface Batch {
  id: string
  medicineId: string
  batchNumber: string
  mfgDate?: string
  expiryDate: string
  purchasePrice: number
  mrp: number
  sellingPrice: number
  receivedQty: number
  freeQty: number
  currentQty: number
  supplierId: string
  purchaseRef: string
  status: StockStatus
}

export interface Customer {
  id: string
  name: string
  mobile: string
  address: string
  type: 'walk_in' | 'regular' | 'credit' | 'corporate'
  openingBalance: number
  createdAt: string
}

export interface Supplier {
  id: string
  name: string
  mobile: string
  address: string
  gstin: string
  drugLicence: string
  contactPerson: string
  paymentTerms: string
  creditLimit: number
  openingBalance: number
  createdAt: string
}

export interface SaleItem {
  id: string
  medicineId: string
  batchId: string
  name: string
  batchNumber: string
  expiryDate: string
  qty: number
  freeQty: number
  rate: number
  mrp: number
  taxRate: number
  discount: number
  total: number
}

export type PaymentMethod = 'cash' | 'upi' | 'card' | 'credit'

export interface Payment {
  method: PaymentMethod
  amount: number
  reference?: string
}

export interface Sale {
  id: string
  uuid: string
  invoiceNo: string
  customerId: string
  date: string
  items: SaleItem[]
  subtotal: number
  discount: number
  tax: number
  total: number
  cost: number
  payments: Payment[]
  status: 'completed' | 'held' | 'cancelled' | 'returned'
  syncStatus: SyncStatus
  cashier: string
}

export interface PurchaseItem {
  id: string
  medicineId: string
  name: string
  batchNumber: string
  expiryDate: string
  qty: number
  freeQty: number
  rate: number
  mrp: number
  taxRate: number
  total: number
}

export interface Purchase {
  id: string
  uuid: string
  invoiceNo: string
  supplierId: string
  date: string
  items: PurchaseItem[]
  subtotal: number
  tax: number
  total: number
  status: 'received' | 'pending'
  syncStatus: SyncStatus
  createdBy: string
}

export interface Expense {
  id: string
  uuid: string
  category: string
  payee: string
  amount: number
  date: string
  note: string
  syncStatus: SyncStatus
}

export interface Prescription {
  id: string
  patientName: string
  patientMobile: string
  doctor: string
  doctorReg: string
  date: string
  items: string[]
  status: 'pending' | 'dispensed' | 'verified'
  pharmacist: string
}

export interface SyncItem {
  id: string
  uuid: string
  type: string
  ref: string
  createdAt: string
  status: SyncStatus
}

export interface Settings {
  storeName: string
  storeAddress: string
  drugLicence: string
  pharmacist: string
  gstin: string
  defaultGstRate: number
  lowStockThreshold: number
  expiryAlertDays: number
  currency: string
  online: boolean
  lastSync: string | null
  pendingCount: number
}

export type PageKey =
  | 'dashboard'
  | 'pos'
  | 'medicines'
  | 'inventory'
  | 'purchase'
  | 'suppliers'
  | 'customers'
  | 'prescriptions'
  | 'returns'
  | 'expiry'
  | 'accounts'
  | 'expenses'
  | 'reports'
  | 'staff'
  | 'settings'
