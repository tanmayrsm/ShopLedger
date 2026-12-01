# ShopLedger

## Stack

Node.js with Express and body-parser, CommonJS modules, a plain browser UI, and a JSON data store.

## Module map

- `routes/products.js` serves the catalog and active coupons.
- `routes/orders.js` lists, reads, places, and cancels orders.
- `routes/customers.js` lists Khata accounts and records settlements.
- `routes/reports.js` serves the dashboard, GST reconciliation, pricing previews, and admin export.
- `lib/coupons.js` normalizes, validates, and calculates coupons.
- `lib/dates.js` handles date normalization, current dates, and fiscal years.
- `lib/inventory.js` checks sellable stock and updates physical stock.
- `lib/invoice.js` computes invoice figures and renders printable HTML.
- `lib/ledger.js` manages Khata charges, reversals, and settlements.
- `lib/orders.js` creates, looks up, filters, and cancels orders.
- `lib/pricing.js` calculates checkout totals and item breakdowns.
- `lib/reports.js` builds dashboard and GST reconciliation summaries.
- `lib/store.js` reads and writes the JSON database and appends audit records.
- `lib/tax.js` resolves GST rates and splits GST into CGST and SGST.

## Commands

- Install the existing dependencies with `npm install`.
- Start the app with `npm start`. The default port is 3000.
- Run workshop tests with `node --test`.

## Rules

1. Write characterization tests before changing behaviour.
2. Change application code only in the modules covered by the ticket.
3. Use in-memory fixtures. Tests must never read or write `data/db.json`.
4. Add no dependencies.
5. Make the smallest fix that works.

## Current ticket

Ticket 1 covers printable invoice totals and the GST breakdown disagreeing with checkout.
Allowed application files are `lib/invoice.js` and, only if needed, `lib/tax.js`.
