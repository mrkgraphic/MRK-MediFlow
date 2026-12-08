# MRK MediFlow — UX Guidelines

## Design system
Derived from `MediFlow_Logo.svg`.

| Token | Value | Use |
| --- | --- | --- |
| `brand-800` | `#06452f` | Primary dark green — actions, headers, nav active |
| `brand-300` | `#2eaa32` | Bright green accent — growth, freshness |
| `gold-600` | `#e9a900` | Premium highlights, profit, sync/important |
| `surface` | white + soft greens | Clean light interface |
| `ink` | green-greys | Text & borders |

Principles: consistent typography (Inter), spacing and radius; buttons/cards/tables
shared across modules; gold only for premium highlights and growth; avoid excessive
animation, unnecessary gradients and crowded dashboards.

## Contextual Quick Add (signature)
- Do not navigate away from the current screen.
- Do not clear the cart or form.
- Restore focus to the original search field.
- Automatically select the newly created record.
- Validate duplicates before creating; use the same master service as the full page.
- Preserve entered data on open/close; support Enter/Escape.

## Speed
Barcode-first search, autocomplete, recent/frequent products, F1–F9 shortcuts,
automatic focus, Enter-to-next-field where safe, inline edit, draft recovery,
avoid full-page reloads.

## Usability
- Minimum clicks, not minimum safety.
- Show batch & expiry clearly; never hide important warnings.
- Keep forms short by default; group advanced fields separately.
- Touch-friendly, readable; destructive actions explicit and auditable.

## Navigation
Collapsible left sidebar with module icons and active highlight; top bar with global
search, store, online/offline, sync count, notifications and profile.
