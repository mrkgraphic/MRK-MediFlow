# MRK MediFlow

## Complete Product Blueprint, Pharmacy Workflow & AI Development Master Plan

**Version:** 1.0\
**Product category:** Pharmacy / Medical Store Management System\
**Initial deployment:** Single pharmacy, single billing counter,
multiple users\
**Architecture direction:** PHP + Laravel + MySQL backend, modern
responsive web frontend, offline-first PWA\
**Core priorities:** Fast workflow, contextual Quick Add, reliable
inventory, online/offline operation, safe synchronization

------------------------------------------------------------------------

# 1. Executive Summary

MRK MediFlow is a modern pharmacy management platform designed around
the real daily workflow of an Indian medical store.

It is not merely a billing application. It connects sales, purchase,
batch-wise inventory, suppliers, customers, prescriptions, returns,
accounts, reports, staff permissions and compliance records.

The defining product principle is:

> **Do not make the user leave the current task just to create a missing
> record. Add what is needed, right where it is needed, then return to
> the exact workflow without losing entered data.**

Examples:

-   During a sale, add a new customer from the customer selector. Save
    and automatically select that customer in the current bill.
-   During purchase entry, add a missing medicine from the product
    selector. Save and automatically insert it into the current purchase
    invoice.
-   During purchase entry, add a new supplier from the supplier
    selector. Save and automatically select the supplier.
-   Preserve the current cart, form values, selected items and
    scroll/context whenever a Quick Add modal closes.

The software should feel simple to a first-time operator and
exceptionally fast to an experienced cashier.

## Product goals

1.  Reduce clicks, typing and unnecessary navigation.
2.  Make billing and purchase entry fast and predictable.
3.  Maintain accurate batch-wise stock and financial records.
4.  Support local offline operation during internet interruptions.
5.  Synchronize data safely when connectivity returns.
6.  Protect prescription, regulated medicine and financial workflows.
7.  Start with a small pharmacy but keep the architecture ready for
    multiple counters and branches.
8.  Provide a polished desktop-first interface that remains responsive
    on tablets and phones.

------------------------------------------------------------------------

# 2. Product Positioning and Initial Scope

## Initial target

-   One medical store / pharmacy.
-   One billing counter initially.
-   Multiple staff accounts.
-   Barcode scanner and thermal printer support.
-   Local operation when internet is unavailable.
-   Online synchronization and remote owner visibility when connected.

## Future scale

The architecture should support:

-   Multiple billing counters.
-   Multiple stores / branches.
-   Central owner dashboard.
-   Branch-level stock and accounts.
-   Centralized product master with branch-specific stock.
-   Supplier and purchase workflows across branches, where appropriate.

Do not build complex multi-branch screens before the single-store
workflow is reliable. Design the database and authorization model so
that future expansion does not require a complete rewrite.

------------------------------------------------------------------------

# 3. Technology Recommendation

## Recommended stack

  -----------------------------------------------------------------------
  Layer                   Recommendation          Reason
  ----------------------- ----------------------- -----------------------
  Backend                 PHP 8.4+ with Laravel   Strong PHP ecosystem,
                                                  validation, queues,
                                                  authentication and
                                                  maintainability

  Database                MySQL 8+                Reliable relational
                                                  data, transactions and
                                                  indexing

  Frontend                React + TypeScript      Fast interactive POS
                                                  experience and reusable
                                                  components

  UI styling              Tailwind CSS +          Consistent, responsive
                          accessible component    interface
                          library                 

  Offline storage         IndexedDB               Structured local data
                                                  and offline transaction
                                                  queue

  PWA                     Service Worker + Web    Installable application
                          App Manifest            and cached app shell

  API                     Versioned Laravel REST  Clear frontend/backend
                          API                     separation

  Background jobs         Laravel Queue; Redis    Imports, reports,
                          when useful             notifications and sync
                                                  processing

  PDF / export            Server-generated PDF    Consistent invoices and
                          and CSV/XLSX            reports

  Deployment              PHP/MySQL hosting or    Fits the chosen backend
                          VPS                     stack
  -----------------------------------------------------------------------

### Why PHP + MySQL with React?

PHP and MySQL are a good foundation for the backend, particularly when
using Laravel. React is recommended for the frontend because the billing
screen needs instant search, cart updates, keyboard shortcuts, modal
workflows and responsive interactions.

The frontend does not need to be React if project constraints make it
unsuitable, but a modern component-based frontend is recommended. Keep
the backend independent through APIs.

### Important deployment note

A normal PHP website cannot keep executing server-side code when the
internet is disconnected. Therefore, offline billing must run through
the installed browser/PWA application using local data and local
storage. When the internet returns, the application synchronizes queued
transactions with the Laravel server.

------------------------------------------------------------------------

# 4. Offline-First + Online Synchronization Architecture

This is a foundational requirement, not a later add-on.

## High-level architecture

``` text
                  ONLINE SERVER
        ┌─────────────────────────────────┐
        │        Laravel REST API         │
        │ Authentication / Validation    │
        │ Business Rules / Sync Engine    │
        └────────────────┬────────────────┘
                         │
                    MySQL Database
                         │
                  Internet Connection
                         │
        ┌────────────────┴────────────────┐
        │       Pharmacy Computer         │
        │                                 │
        │   React PWA / Installed App    │
        │   ┌─────────────────────────┐   │
        │   │ POS / Purchase / Stock  │   │
        │   │ Customer / Supplier     │   │
        │   └────────────┬────────────┘   │
        │                │                │
        │          IndexedDB              │
        │   ┌─────────────────────────┐   │
        │   │ Cached reference data   │   │
        │   │ Pending transactions   │   │
        │   │ Sync queue / metadata  │   │
        │   └─────────────────────────┘   │
        └─────────────────────────────────┘
```

## Offline-capable operations

Subject to previously synchronized data and configured safety rules:

-   Search locally cached medicines.
-   View locally cached customer and supplier records.
-   Create a draft sale.
-   Record an offline sale with a unique local transaction ID.
-   Print a local receipt if the printer is available.
-   Create permitted customer records.
-   Create permitted purchase drafts.
-   Record selected stock operations under controlled rules.
-   View recent locally available transactions.

## Operations requiring special controls

Do not assume every operation is safe offline.

-   Prescription-required and restricted medicine dispensing must follow
    applicable legal requirements and verification controls.
-   Offline stock may be stale if another counter or branch has sold the
    same stock.
-   Supplier payment and financial posting need idempotency and
    reconciliation.
-   Offline purchase receiving must not create duplicate supplier
    invoices.
-   Branch transfers and shared stock operations need server
    reconciliation.

## Synchronization design

Each locally created transaction must have:

-   Globally unique UUID.
-   Store ID and device ID.
-   Local sequence number.
-   Created timestamp.
-   User ID.
-   Transaction type.
-   Payload version.
-   Sync status.
-   Server acknowledgement / server ID.
-   Error or conflict details where applicable.

Suggested sync states:

-   `pending`
-   `syncing`
-   `synced`
-   `needs_review`
-   `failed`

### Sync process

1.  Detect network availability, but do not rely on browser connectivity
    status alone.
2.  Attempt a lightweight authenticated API health check.
3.  Read pending items from the local sync queue.
4.  Send transactions in a safe, ordered manner.
5.  Server validates permissions, business rules, stock and duplicate
    IDs.
6.  Server processes each transaction idempotently.
7.  Server returns acknowledgement, server IDs and any conflict details.
8.  Client marks acknowledged items as synced.
9.  Refresh changed reference data and stock snapshots.
10. Show unresolved conflicts to an authorized user.

### Conflict handling

Never silently overwrite important data.

Examples:

-   Two counters sell the last unit while offline: server must detect
    the conflict and flag it for review; do not silently pretend both
    sales had valid stock.
-   Two users edit the same medicine master: use version numbers or
    updated timestamps and require resolution where values conflict.
-   A duplicate invoice is uploaded: reject or flag it using store,
    supplier, invoice number and other matching details.
-   A transaction is retried after a timeout: the same UUID must not
    create a second sale or payment.

### Critical safety rule

Offline support is not permission to bypass pharmacy regulation,
prescription verification, authorization or safe stock rules. Define
which operations are allowed offline and which must wait for
verification.

------------------------------------------------------------------------

# 5. Core UX Principle: Contextual Quick Add Everywhere

This is the signature feature of MRK MediFlow.

## A. Sales -- Quick Add Customer

Flow:

1.  Cashier opens New Sale.
2.  Cashier searches customer by name or mobile.
3.  If not found, click **+ Add Customer** beside the search field.
4.  A compact modal or drawer opens.
5.  Enter minimum required details.
6.  Click **Save & Select**.
7.  Customer is saved and automatically selected in the current sale.
8.  Existing cart items and all sale values remain unchanged.

Suggested fields:

-   Customer name (required where applicable).
-   Mobile number.
-   Address (optional).
-   Customer type / notes (optional).
-   Consent preferences where communication is involved.

## B. Purchase -- Quick Add Medicine

Flow:

1.  User opens Purchase Entry.
2.  Search medicine or scan barcode.
3.  If missing, click **+ New Medicine** beside the search field.
4.  Compact medicine form opens.
5.  Enter medicine master details.
6.  Save.
7.  New medicine is automatically inserted into the active purchase
    invoice.
8.  User enters batch number, expiry, quantity, free quantity, rate, MRP
    and tax.
9.  Purchase form remains intact.

Important distinction:

-   Medicine master describes the product.
-   Batch record describes a particular batch received.
-   One medicine can have many batches.
-   Purchase entry must not combine master and batch into one ambiguous
    record.

## C. Purchase -- Quick Add Supplier

1.  Search supplier.
2.  Click **+ Add Supplier**.
3.  Enter supplier details.
4.  Save.
5.  Automatically select supplier in the active purchase.
6.  Preserve invoice number and line items.

## D. Other Quick Add locations

  Screen                Contextual creation
  --------------------- ----------------------------------
  POS                   Customer, permitted product
  Purchase              Medicine, supplier, manufacturer
  Expenses              Expense category, payee
  Supplier payment      Supplier
  Customer collection   Customer
  Prescription          Patient, doctor
  Stock adjustment      Reason / category
  Returns               Customer, supplier, item lookup

## Universal Quick Add rules

-   Do not navigate away from the current screen.
-   Do not clear the cart or form.
-   Restore focus to the original search field.
-   Automatically select the newly created record.
-   Validate duplicates before creating.
-   Use the same master record service as the full management page.
-   Respect role permissions.
-   Show success or actionable error messages.
-   Support keyboard navigation and Enter/Escape behavior.
-   Keep advanced optional fields out of the initial compact form.
-   Allow opening the full record editor when needed.

## Quick Add UI pattern

``` text
[Search customer by name / mobile........] [ + Add ]

             QUICK ADD CUSTOMER
       Name:       [________________]
       Mobile:     [________________]
       Address:    [Optional_______]

       [Save & Select]       [Cancel]
```

------------------------------------------------------------------------

# 6. Application Navigation and Screen Structure

## Main navigation

1.  Dashboard
2.  Sales / POS
3.  Medicine Master
4.  Inventory / Stock
5.  Purchase
6.  Suppliers
7.  Customers
8.  Prescriptions
9.  Sales Returns
10. Purchase Returns
11. Expiry & Recall
12. Accounts & Payments
13. Expenses
14. Reports
15. Staff & Permissions
16. Settings
17. Backup & Sync Status

## Common application layout

### Left sidebar

-   Clear module names and icons.
-   Collapsible navigation.
-   Current page highlight.
-   Frequently used actions near the top.
-   Avoid excessive nested menus.

### Top bar

-   Global search.
-   Current store / branch.
-   Online / Offline indicator.
-   Sync pending count.
-   Notifications.
-   User profile.
-   Help / keyboard shortcuts.

### Main workspace

-   Clear page title and primary action.
-   Search and filters.
-   Compact data tables.
-   Contextual actions.
-   Empty states with helpful next steps.

### Modal and drawer rules

Use modal or side drawer for quick, focused tasks. Use a full page for
complex workflows such as full medicine editing, purchase history,
detailed ledgers and reports.

------------------------------------------------------------------------

# 7. Modules and Functional Requirements

## Module 1: Dashboard

Display:

-   Today's sales.
-   Bill count.
-   Average bill value.
-   Gross profit estimate / finalized gross profit.
-   Cash received.
-   UPI received.
-   Card received.
-   Credit sales.
-   Purchase total.
-   Customer outstanding.
-   Supplier outstanding.
-   Low stock count.
-   Near-expiry count.
-   Expired / quarantined stock.
-   Sync status and pending transactions.

Dashboard values must come from real transactions, not hardcoded demo
figures.

## Module 2: POS / Sales Billing

Features:

-   Barcode scanning.
-   Instant product search.
-   Keyboard-first workflow.
-   Batch selection.
-   Stock and expiry visibility.
-   Quantity and unit handling.
-   Applicable tax calculation.
-   Configurable discount with permissions.
-   Customer selector and Quick Add.
-   Prescription capture / verification workflow.
-   Cash, UPI, card and credit.
-   Split payment.
-   Hold / resume bill.
-   Print / PDF receipt.
-   Return and cancellation workflows.
-   Offline sale queue where permitted.

POS must remain responsive with a realistic large medicine catalogue.

## Module 3: Medicine Master

Fields:

-   Product name.
-   Generic name.
-   Brand.
-   Manufacturer.
-   Composition.
-   Strength.
-   Dosage form.
-   Pack size.
-   Barcode / alternate barcode.
-   HSN.
-   Applicable GST rate.
-   Schedule category.
-   Minimum stock.
-   Maximum stock.
-   Rack location.
-   Active / inactive state.

Support duplicate detection by barcode, product name, brand, strength,
dosage form and pack size.

## Module 4: Batch-wise Inventory

Fields:

-   Medicine ID.
-   Batch number.
-   Manufacturing date, if available.
-   Expiry date.
-   Purchase price.
-   MRP.
-   Selling price.
-   Received quantity.
-   Free quantity.
-   Current quantity.
-   Supplier.
-   Purchase invoice reference.
-   Stock status.

Maintain immutable or auditable stock movements for:

-   Purchase receipt.
-   Sale.
-   Customer return.
-   Supplier return.
-   Damage.
-   Expiry.
-   Adjustment.
-   Transfer.
-   Correction with authorization.

Implement FEFO (First Expiry, First Out) suggestions where appropriate,
while allowing authorized selection according to applicable rules.

## Module 5: Purchase Management

Workflow:

1.  Select supplier.
2.  Quick Add supplier if missing.
3.  Enter supplier invoice number and date.
4.  Check duplicate invoice.
5.  Search or Quick Add medicine.
6.  Enter batch and expiry.
7.  Enter quantity and free quantity.
8.  Enter purchase rate, MRP and applicable tax.
9.  Review invoice totals.
10. Verify received goods.
11. Save / post purchase.
12. Update stock and supplier ledger transactionally.

Support purchase orders, goods receiving, purchase returns, credit
notes, spreadsheet import and OCR-assisted invoice entry with human
verification.

## Module 6: Supplier Management

-   Supplier name.
-   Mobile.
-   Address.
-   GSTIN.
-   Drug licence details where applicable.
-   Contact person.
-   Payment terms.
-   Credit limit.
-   Opening balance.
-   Purchase history.
-   Payment history.
-   Ledger and outstanding.

## Module 7: Customer Management

-   Customer name.
-   Mobile.
-   Address.
-   Purchase history.
-   Payment history.
-   Credit balance.
-   Return history.
-   Prescription records where appropriate.
-   Consent-based reminders.

Do not treat an old prescription or previous purchase as automatic
authorization for a new dispensing event.

## Module 8: Prescription Management

-   Prescription image / document.
-   Patient details.
-   Prescriber name and registration details.
-   Prescription date.
-   Prescribed items.
-   Dispensed quantity.
-   Pharmacist verification.
-   Dispensing date and time.
-   Refill / repeat-dispensing controls where legally permitted.
-   Secure access and audit trail.

## Module 9: Returns

Customer returns and supplier returns must be separate workflows.

Capture:

-   Original invoice.
-   Item and batch.
-   Quantity.
-   Return reason.
-   Condition.
-   Approval.
-   Refund / credit note.
-   Stock disposition.

Returned medicine must not automatically become saleable stock. It
requires appropriate inspection and disposition.

## Module 10: Expiry and Recall

-   Configurable advance alerts.
-   Near-expiry reports.
-   Expired stock blocking.
-   Quarantine.
-   Recall tracking.
-   Supplier return tracking.
-   Disposal / write-off record.
-   Batch-level audit trail.

Suggested configurable alerts: 180, 90 and 30 days. These are
operational defaults, not legal definitions.

## Module 11: Accounts and Payments

-   Cash book.
-   UPI.
-   Card.
-   Bank.
-   Customer collections.
-   Supplier payments.
-   Credit sales.
-   Expenses.
-   Ledger entries.
-   Reconciliation.
-   Profit and loss.
-   Gross margin.
-   Cost of goods sold.

Use proper accounting entries and transaction references. Never treat
sales minus purchases as profit.

## Module 12: Reports and Analytics

-   Daily / monthly sales.
-   Medicine-wise sales.
-   Batch-wise stock.
-   Purchase report.
-   Expiry report.
-   Low-stock report.
-   Supplier ledger.
-   Customer ledger.
-   Cash book.
-   Expense report.
-   Gross profit and P&L.
-   Stock valuation.
-   Tax reports.
-   User activity report.

Support date filters, branch filters, export and print.

## Module 13: Staff and Permissions

Suggested roles:

-   Owner / Admin.
-   Pharmacist.
-   Billing operator.
-   Stock manager.
-   Accountant.
-   Store manager.
-   Auditor (read-only).

Permissions must be granular:

-   View.
-   Create.
-   Edit.
-   Approve.
-   Cancel.
-   Return.
-   Discount.
-   Stock adjustment.
-   Financial posting.
-   Export.
-   User management.

------------------------------------------------------------------------

# 8. Speed and Interaction Design

## Keyboard shortcuts

  Shortcut   Action
  ---------- -----------------------------------------------------
  F1         New Sale
  F2         Focus Medicine Search
  F3         Customer Quick Add
  F4         Payment
  F5         Hold Bill
  F6         Resume Bill
  F7         Purchase
  F8         Sales Return
  F9         Print
  Esc        Close modal / cancel current non-destructive action

Shortcuts must be configurable and must not conflict with browser or
assistive technology shortcuts unnecessarily.

## Speed features

-   Barcode-first search.
-   Autocomplete.
-   Recent products.
-   Frequent products.
-   Smart defaults.
-   Automatic focus.
-   Enter-to-next-field where safe.
-   Inline edit for suitable fields.
-   Bulk import.
-   Draft recovery.
-   One-click repeat draft.
-   Global search.
-   Clear loading and save status.
-   Avoid unnecessary full-page reloads.

## Usability principles

-   Minimum clicks, not minimum safety.
-   Show batch and expiry information clearly.
-   Never hide important warnings.
-   Keep forms short by default.
-   Group advanced fields separately.
-   Use readable text and touch-friendly controls.
-   Do not overuse animation.
-   Do not overload the dashboard.
-   Make destructive actions explicit and auditable.

------------------------------------------------------------------------

# 9. Database Design -- Initial Entity Map

Suggested tables:

### Identity and organization

-   users
-   roles
-   permissions
-   role_permissions
-   user_roles
-   stores
-   store_users
-   devices

### Product and inventory

-   medicines
-   manufacturers
-   medicine_barcodes
-   medicine_batches
-   stock_movements
-   stock_adjustments
-   stock_transfers
-   stock_snapshots

### Purchase

-   suppliers
-   purchase_orders
-   purchase_order_items
-   goods_receipts
-   purchases
-   purchase_items
-   purchase_returns
-   purchase_return_items

### Sales

-   customers
-   sales
-   sale_items
-   sale_payments
-   sales_returns
-   sales_return_items
-   held_sales

### Pharmacy records

-   doctors
-   prescriptions
-   prescription_items
-   dispensing_records
-   regulated_supply_registers

### Finance

-   payment_methods
-   payments
-   payment_allocations
-   ledgers
-   ledger_entries
-   expenses
-   expense_categories
-   cash_sessions
-   reconciliations

### Platform and operations

-   notifications
-   audit_logs
-   attachments
-   sync_devices
-   sync_transactions
-   sync_conflicts
-   import_jobs
-   export_jobs
-   settings

## Database rules

-   Use foreign keys where appropriate.
-   Add indexes for barcode, product search, invoice number, batch
    number, expiry and transaction date.
-   Use decimal types for money and quantities; never floating-point for
    financial amounts.
-   Use database transactions for sale, purchase, payment and stock
    posting.
-   Keep financial and stock movements auditable.
-   Avoid hard deletion of posted transactions.
-   Use store / branch scope on business records.
-   Use UUIDs for offline-created records and idempotency keys for sync.

------------------------------------------------------------------------

# 10. Security, Compliance and Data Protection

Implement:

-   Secure authentication.
-   Password hashing.
-   Role-based authorization.
-   API validation.
-   CSRF protection where applicable.
-   Rate limiting.
-   Secure file storage.
-   Protected prescription access.
-   Audit logs.
-   Encrypted transport.
-   Backup and restore testing.
-   Session management.
-   Device registration and revocation.
-   Data retention policies.

## India-specific pharmacy and tax compliance

The application must support configurable controls for applicable Indian
requirements, including:

-   Drug licence information.
-   Registered pharmacist information.
-   Prescription-required medicines.
-   Schedule H, H1 and X workflows.
-   H1 register and other applicable records.
-   Schedule X controls where relevant.
-   GST invoice fields and applicable tax treatment.
-   Batch, expiry and recall records.

The software is not a substitute for a registered pharmacist or legal
review. Confirm current applicable rules with qualified professionals
and official regulatory sources before production deployment. Do not
hardcode assumptions that all medicines have the same tax rate or
dispensing requirements.

------------------------------------------------------------------------

# 11. Offline Security and Operational Rules

Offline mode must have clear boundaries.

### Allowed only when required reference data is cached

-   Medicine lookup.
-   Customer lookup.
-   Draft sale.
-   Locally recorded sale for permitted products.
-   Local receipt printing.
-   Draft purchase.
-   Limited customer creation.

### Require special verification or online confirmation where applicable

-   Restricted medicine dispensing.
-   Prescription verification when required.
-   Shared stock reservation.
-   Cross-branch transfers.
-   Supplier financial posting where duplicate risk exists.
-   Sensitive account changes.

### Local device protection

-   Do not store plain passwords.
-   Minimize personal and prescription data cached locally.
-   Provide device logout and revocation.
-   Protect local database access as far as the platform allows.
-   Clear or expire sensitive local cache according to policy.
-   Show the operator when data is pending synchronization.

------------------------------------------------------------------------

# 12. AI-Assisted Features -- Later Phases

AI must assist staff, not make unsafe clinical decisions.

Potential features:

-   Purchase invoice OCR.
-   Product name matching suggestions.
-   Duplicate medicine detection.
-   Reorder recommendations.
-   Slow-moving stock analysis.
-   Expiry risk summaries.
-   Sales trend summaries.
-   Natural-language business reports.
-   Supplier invoice discrepancy detection.

AI must not independently diagnose patients, prescribe medicines,
recommend treatment or bypass pharmacist verification.

All OCR and AI-extracted financial, batch, expiry and product data must
be reviewed before posting.

------------------------------------------------------------------------

# 13. Development Roadmap

## Phase 0 -- Discovery and repository setup

-   Inspect existing files and hosting.
-   Confirm PHP, Laravel, MySQL and frontend versions.
-   Prepare requirements and architecture.
-   Define user roles.
-   Define offline boundaries.
-   Prepare UI design system.
-   Prepare database entity map.

Deliverables: architecture document, screen map, database plan and
development backlog.

## Phase 1 -- Foundation and application shell

-   Laravel project.
-   React + TypeScript frontend.
-   API authentication.
-   Role and permission foundation.
-   Store and device model.
-   Navigation and responsive layout.
-   Reusable forms, tables, modals and notifications.

## Phase 2 -- Master data and Quick Add

-   Medicine master.
-   Manufacturer.
-   Customer.
-   Supplier.
-   Contextual Quick Add service.
-   Duplicate detection.
-   Auto-select after creation.
-   Form-state preservation.

This phase is critical because Quick Add is the signature workflow.

## Phase 3 -- Purchase and inventory

-   Purchase entry.
-   Batch management.
-   Stock movement ledger.
-   Supplier ledger.
-   Purchase returns.
-   Expiry controls.
-   Stock reports.

## Phase 4 -- POS and sales

-   Barcode search.
-   Fast cart.
-   Batch selection.
-   Customer Quick Add.
-   Payment.
-   Receipt printing.
-   Hold / resume.
-   Sales return.
-   Prescription controls.

## Phase 5 -- Accounts and reporting

-   Cash book.
-   UPI / card / bank.
-   Customer and supplier collections.
-   Expenses.
-   Ledger.
-   Gross profit and P&L.
-   Reports and exports.

## Phase 6 -- Offline PWA and synchronization

-   PWA installation.
-   Service worker.
-   IndexedDB schema.
-   Local transaction queue.
-   UUID and idempotency.
-   Sync API.
-   Conflict management.
-   Offline status and recovery.

## Phase 7 -- Compliance, security and hardening

-   Regulatory workflows.
-   Audit logs.
-   Permission tests.
-   Backup and restore.
-   Security review.
-   Data retention.
-   Performance tests.

## Phase 8 -- Pilot deployment

-   Install in one real pharmacy.
-   Import verified medicine and supplier records.
-   Train staff.
-   Run test transactions.
-   Compare stock and accounts.
-   Test internet outage and recovery.
-   Collect operator feedback.
-   Fix workflow friction before wider rollout.

------------------------------------------------------------------------

# 14. Acceptance Tests -- Real Pharmacy Scenarios

The system is not complete until these tests pass.

1.  Add a new customer from POS and automatically select them in the
    active bill.
2.  Add a medicine from purchase and automatically insert it into the
    current invoice.
3.  Add a supplier from purchase and automatically select them.
4.  Verify all entered form data survives opening and closing Quick Add.
5.  Detect a duplicate barcode and suggest the existing medicine.
6.  Sell from the correct batch and reduce its stock.
7.  Block expired or quarantined stock from sale.
8.  Prevent overselling under simultaneous transactions.
9.  Process a customer return with original invoice reference.
10. Process supplier return with correct stock and ledger entries.
11. Record cash + UPI split payment.
12. Recover an interrupted draft.
13. Create an allowed offline transaction with a unique UUID.
14. Synchronize the transaction exactly once after reconnecting.
15. Detect stock conflicts without silently overwriting.
16. Prevent unauthorized discount, cancellation and stock adjustment.
17. Verify prescription and regulated medicine controls.
18. Reconcile cash and digital payments.
19. Restore a backup in a test environment.
20. Verify reports against underlying transaction records.

------------------------------------------------------------------------

# 15. Performance Targets

Treat these as engineering targets to measure, not unverified promises.

-   Cached medicine search: target under 200 ms on reference hardware.
-   Common UI interactions: target under 100 ms where practical.
-   Online API response: target under 500 ms for common operations under
    agreed test load.
-   POS must remain responsive with a large realistic product catalogue.
-   No duplicate sale or payment when requests are retried.
-   No silent data loss on browser refresh or temporary network failure.
-   Sync queue must recover after restart.

Define reference hardware, database size, network conditions and test
dataset before benchmarking.

------------------------------------------------------------------------

# 16. AI Coding Agent Execution Prompt

You are implementing MRK MediFlow from this blueprint.

First inspect the existing repository and report:

1.  Current folder structure.
2.  PHP version.
3.  Laravel version, if present.
4.  MySQL version and database configuration approach.
5.  Frontend framework and versions.
6.  Existing authentication and modules.
7.  Hosting and deployment constraints.
8.  Existing errors and technical risks.

Do not overwrite working files or create a second application inside an
existing project without explaining why.

Then create:

-   `docs/PRODUCT_BLUEPRINT.md`
-   `docs/ARCHITECTURE.md`
-   `docs/DATABASE_DESIGN.md`
-   `docs/OFFLINE_SYNC_DESIGN.md`
-   `docs/UX_GUIDELINES.md`
-   `docs/IMPLEMENTATION_ROADMAP.md`
-   `docs/TEST_PLAN.md`

After documentation, implement only the first approved development
phase.

For every phase:

1.  Explain intended changes.
2.  List files to create or modify.
3.  Implement the feature.
4.  Run relevant tests.
5.  Report completed work and known limitations.
6.  Do not claim a feature works unless it has been tested.

Build real connected functionality, not static mockups.

Do not skip the contextual Quick Add requirement.

Do not treat offline mode as a simple cached website. Implement a
deliberate local transaction and synchronization design.

Do not sacrifice regulatory safety or data integrity for speed.

The final product must be maintainable, secure, responsive, fast and
suitable for a real pharmacy pilot.

------------------------------------------------------------------------

# 17. Final Product Principles

1.  **Fast:** Every common operation should require minimum practical
    interactions.
2.  **Simple:** A new employee should understand the interface quickly.
3.  **Contextual:** Add missing records exactly where they are needed.
4.  **Accurate:** Batch, expiry, quantity, tax and accounts must
    reconcile.
5.  **Offline-capable:** Continue permitted work during internet
    interruption.
6.  **Synchronized:** Upload transactions safely when connection
    returns.
7.  **Auditable:** Important actions must be traceable.
8.  **Safe:** Do not bypass prescription, pharmacist or regulatory
    controls.
9.  **Scalable:** Start with one shop and prepare for future branches.
10. **Practical:** Validate the product with real pharmacy staff before
    commercial rollout.

**MRK MediFlow -- Less Clicking. Faster Billing. Smarter Pharmacy
Management.**
