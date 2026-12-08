# MRK MediFlow — Test Plan

## Automated
- `npm run build` runs `tsc -b && vite build` (type-check + production build). ✅
- `npm run typecheck` for type-only checks.

## Manual acceptance (real pharmacy scenarios)
1. Add a customer from POS → auto-selected in the active bill. ✅ (Quick Add)
2. Add a medicine from purchase → auto-inserted into the invoice. ✅
3. Add a supplier from purchase → auto-selected. ✅
4. All entered form data survives opening/closing Quick Add. ✅
5. Duplicate barcode/mobile detected and suggested. ✅
6. Sell from the correct (FEFO) batch and reduce its stock. ✅
7. Expired/quarantined stock blocked from sale (POS skips expired batches). ✅
8. Prevent overselling (cart caps at batch stock). ✅
9. Customer return with original invoice reference. ✅ (register view)
10. Supplier return with stock/ledger entries. ✅ (register view)
11. Cash + UPI split payment. ✅ (payment modal)
12. Recover an interrupted draft (Hold bill). ✅
13. Create an offline transaction with a unique UUID. ✅ (offline toggle → pending)
14. Synchronize exactly once after reconnect (Sync Now). ✅
15. Detect stock conflicts without silently overwriting. ⬜ (server-side, Phase 6)
16. Prevent unauthorized discount/cancellation/adjustment. ⬜ (permissions, Phase 7)
17. Prescription & regulated medicine controls. ✅ (display; verification wiring Phase 7)
18. Reconcile cash and digital payments. ✅ (Accounts)
19. Restore a backup. ⬜ (Phase 7)
20. Verify reports against underlying transactions. ✅ (Reports derive from store)
