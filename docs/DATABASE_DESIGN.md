# MRK MediFlow — Database Design

The client repository currently mirrors the domain model (`src/types/index.ts`).
For the Laravel backend, use these entities (with foreign keys, indexes on barcode /
search / invoice / batch / expiry / date, decimals for money, and UUIDs + idempotency
keys for offline sync):

- **Identity:** users, roles, permissions, role_permissions, user_roles, stores,
  store_users, devices
- **Products & stock:** medicines, manufacturers, medicine_barcodes, medicine_batches,
  stock_movements, stock_adjustments, stock_transfers, stock_snapshots
- **Purchase:** suppliers, purchase_orders(+items), goods_receipts, purchases(+items),
  purchase_returns(+items)
- **Sales:** customers, sales, sale_items, sale_payments, sales_returns(+items), held_sales
- **Pharmacy records:** doctors, prescriptions(+items), dispensing_records,
  regulated_supply_registers
- **Finance:** payment_methods, payments, payment_allocations, ledgers, ledger_entries,
  expenses, expense_categories, cash_sessions, reconciliations
- **Platform:** notifications, audit_logs, attachments, sync_devices, sync_transactions,
  sync_conflicts, import_jobs, export_jobs, settings

**Rules:** use DB transactions for sale/purchase/payment/stock posting; avoid hard
deletes of posted transactions; keep financial & stock movements auditable; scope
business records by store; use UUIDs and idempotency keys for offline-created records.
