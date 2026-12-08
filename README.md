# MRK MediFlow — Smart Pharmacy Management

A premium, modern, professional Pharmacy Management UI built on the brand identity
of the supplied `MediFlow_Logo.svg`. The interface uses the logo's dark-green,
bright-green and gold palette consistently across every module.

**Brand tagline:** Smart Pharmacy Management.

> Less Clicking. Faster Billing. Smarter Pharmacy Management.

## What's included

A fully functional **React + TypeScript + Vite + Tailwind CSS** application shell:

- **Design system** derived from the logo (brand greens, gold, silver, soft shadows,
  consistent typography, spacing, buttons, tables, cards, badges).
- **Responsive sidebar** with all modules, current-page highlight and collapse.
- **Top bar** with global search, store selector, **online/offline** indicator,
  **sync** status with pending count, notifications and profile.
- **Dashboard** — real metrics computed from transactions (today's sales, bills,
  gross profit, payment mix, 7-day chart, low-stock & expiry alerts).
- **Sales / POS** — barcode-first search, instant cart, batch/expiry visibility,
  discount, split payment, hold bill, and **Quick Add Customer**.
- **Medicine Master** — search, filters, add & edit, schedule/GST/rack/stock.
- **Inventory / Stock** — batch-wise stock with FEFO, expiry and status alerts.
- **Purchase** — full purchase entry with **Quick Add Medicine** and
  **Quick Add Supplier**, batch/expiry/rate/MRP lines, invoice posting.
- **Suppliers & Customers** — master lists with outstanding and credit views.
- **Prescriptions, Returns, Expiry & Recall, Accounts, Expenses, Reports,
  Staff & Permissions, Settings** — consistent, functional modules.
- **Offline / online sync** — toggle connectivity, queue pending transactions,
  run sync and see history.
- **Installable PWA** — web app manifest, app-shell service worker, install
  prompt and real online/offline detection.

## Design system

| Token | Value | Use |
| --- | --- | --- |
| `brand-800` | `#06452f` | Primary dark green (actions, header) |
| `brand-300` | `#2eaa32` | Bright green accent |
| `gold-600` | `#e9a900` | Premium highlights, growth |
| `ink` | green-greys | Text & borders |
| `surface` | white / soft greens | Backgrounds |

## Getting started

```bash
npm install
npm run dev      # start the dev server (opens http://localhost:5173)
npm run build    # type-check + production build
npm run preview  # preview the production build
```

## Data layer

The app uses a client-side repository (`src/data/store.tsx`) that persists to
`localStorage`. All dashboard and report figures come from real records, and the
same store backs the Quick Add workflows. This repository is designed to be
swapped for the Laravel REST API without changing component contracts.

## Project structure

```
src/
  components/
    layout/      Sidebar, Topbar, AppShell, BrandLogo
    quickadd/    QuickAddCustomer, QuickAddMedicine, QuickAddSupplier
    ui/          Button, Card, Badge, Modal, DataTable, StatCard, Field, Toast...
  data/          seed.ts (realistic dataset), store.tsx (context + persistence)
  lib/           format.ts (currency, dates, ids)
  pages/         Dashboard, POS, Medicines, Inventory, Purchase, Suppliers,
                 Customers, Prescriptions, Returns, Expiry, Accounts,
                 Expenses, Reports, Staff, Settings
  types/         index.ts (domain model)
```
