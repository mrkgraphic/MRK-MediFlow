# MRK MediFlow — Implementation Roadmap

- **Phase 0 — Discovery & design system:** repository inspection, brand identity from
  the logo, design tokens, screen map, database plan. ✅ (this delivery)
- **Phase 1 — Foundation & shell:** React + TS + Tailwind, app shell (sidebar/topbar),
  reusable components, store, data layer. ✅
- **Phase 2 — Master data & Quick Add:** medicine master, customer, supplier,
  contextual Quick Add with duplicate detection and auto-select. ✅
- **Phase 3 — Purchase & inventory:** purchase entry (Quick Add medicine/supplier),
  batch management, stock ledger, expiry controls, inventory view. ✅
- **Phase 4 — POS & sales:** barcode search, fast cart, batch selection, customer
  Quick Add, payment (split), hold bill, receipt. ✅ (print/receipt PDF to be wired
  to server-side generation later)
- **Phase 5 — Accounts & reporting:** cash/UPI/card/credit, ledger, expenses,
  reports & exports. ✅ (server PDF/CSV later)
- **Phase 6 — Offline PWA & sync:** service worker + app-shell caching, web app
  manifest, install prompt, real online/offline detection, local sync queue
  simulation. ✅ front-end PWA (IndexedDB persistence + Laravel sync API still
  pending the backend)
- **Phase 7 — Compliance & hardening:** regulatory workflows, audit logs, backups,
  security review. ⬜
- **Phase 8 — Pilot deployment:** real pharmacy, staff training, outage tests. ⬜

## Known limitations (this delivery)
- Data persists to `localStorage` (no server yet). Swappable for the Laravel API.
- Receipt/PDF and CSV export are simulated (toast) pending server generation.
- The service worker registers in production builds only (`npm run build && npm run preview`); dev mode skips it so Vite HMR is not disrupted.
- The offline transaction queue is a local simulation; IndexedDB persistence and the Laravel sync API arrive with the backend.
