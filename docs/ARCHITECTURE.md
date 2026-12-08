# MRK MediFlow — Architecture

## Implemented now (Phase 1 — application shell + master data + POS)
A single-page **React + TypeScript + Vite + Tailwind CSS** frontend.

- `src/data/store.tsx` — client-side repository (React context) persisted to
  `localStorage`. All screens read from it. It is the single contract that will be
  replaced by the Laravel REST API without changing components.
- `src/components/ui/*` — reusable design-system components (Button, Card, Badge,
  Modal, DataTable, StatCard, Field, Toast, EmptyState, PageHeader).
- `src/components/quickadd/*` — contextual Quick Add (customer, medicine, supplier).
- `src/pages/*` — Dashboard, POS, Medicines, Inventory, Purchase, Suppliers,
  Customers, Prescriptions, Returns, Expiry, Accounts, Expenses, Reports, Staff, Settings.
- `src/lib/format.ts` — currency (INR), dates, ids/UUIDs.

## Target production stack (per blueprint)
| Layer | Recommendation |
| --- | --- |
| Backend | PHP 8.4+ / Laravel REST API |
| Database | MySQL 8+ (transactions, indexes, decimals for money) |
| Frontend | React + TypeScript (this app) |
| Offline | IndexedDB + local transaction queue + service worker (PWA) |
| Export | Server-generated PDF / CSV / XLSX |

## Data flow
UI → store context → `localStorage` (now) → Laravel API + MySQL (later).
Offline transactions carry a UUID, store/device id, local sequence, sync status and
server acknowledgement for idempotent, conflict-safe synchronization.
