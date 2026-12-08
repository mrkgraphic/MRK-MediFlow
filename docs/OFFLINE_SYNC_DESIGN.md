# MRK MediFlow — Offline & Sync Design

## Offline-capable (when reference data is cached)
Medicine/customer/supplier lookup, draft sale, locally recorded sale for permitted
products, local receipt printing, draft purchase, limited customer creation.

## Require verification / online confirmation
Restricted medicine dispensing, prescription verification, shared stock reservation,
cross-branch transfers, supplier financial posting with duplicate risk, sensitive
account changes.

## Local transaction envelope
UUID, store id, device id, local sequence, created timestamp, user id, type, payload
version, sync status (`pending | syncing | synced | needs_review | failed`), server
acknowledgement / server id, error/conflict details.

## Sync process
1. Lightweight authenticated health check (not just `navigator.onLine`).
2. Read pending queue → send in safe, ordered manner.
3. Server validates permissions, business rules, stock, duplicate IDs.
4. Server processes each transaction idempotently (same UUID never creates a second
   sale/payment).
5. Client marks acknowledged items synced, refreshes reference data/stock snapshots,
   and surfaces unresolved conflicts to an authorized user.

## Conflict handling
Never silently overwrite: detect double-sell of the last unit, concurrent master
edits (version numbers), duplicate invoices, and retried timeouts.

> The in-app top bar exposes **Online/Offline** toggle, a **pending sync count** and a
> **Sync Now** action to exercise this workflow (see `src/data/store.tsx`).
