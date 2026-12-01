# ShopLedger — Checkpoint 1: Explain (read-only)

Ticket 1 covers the invoice and GST mismatch. This checkpoint is a source review of [the workshop repository](https://github.com/JayanGupta/ShopLedger). No application files were edited, no packages were installed, and no server or tests were run.

## I am sure — verified in the source

ShopLedger is an Express point-of-sale app for a wholesale and retail shop. Staff can look up stock, place orders, and bill registered customers on credit through Khata. They can also review order history, print GST invoices, and see discrepancies in the GST audit view.

| Path | Responsibility |
| --- | --- |
| [server.js](https://github.com/JayanGupta/ShopLedger/blob/main/server.js) | Starts the Express app, serves the browser UI, mounts the API, and serves printable invoices. |
| [config.js](https://github.com/JayanGupta/ShopLedger/blob/main/config.js) | Holds shop details, HSN GST slabs, default rates, coupon settings, and inventory defaults. |
| [routes/](https://github.com/JayanGupta/ShopLedger/tree/main/routes) | Handles product, order, customer, and report requests. |
| [lib/](https://github.com/JayanGupta/ShopLedger/tree/main/lib) | Implements pricing, tax, coupons, stock, orders, Khata, invoices, and persistence. |
| [public/](https://github.com/JayanGupta/ShopLedger/tree/main/public) | Contains the browser interface for checkout, history, Khata, and GST audit. |
| [data/db.json](https://github.com/JayanGupta/ShopLedger/blob/main/data/db.json) | Stores products and stock, customers, orders, audit records, and the next order ID. |

### Order placement

1. `POST /api/orders` in `routes/orders.js` calls `store.read()` and resolves each product through `inventory.find()`. It copies the catalog price and HSN into the order line, parses the quantity, and checks sellable stock with `inventory.check()`. [Source](https://github.com/JayanGupta/ShopLedger/blob/main/routes/orders.js#L27-L55)
2. The route normalizes and validates the coupon, then calls `pricing.computeTotals()`. For Khata payments, `ledger.chargeOrderToKhata()` checks the account and credit limit and applies the debit in memory. [Source](https://github.com/JayanGupta/ShopLedger/blob/main/routes/orders.js#L57-L84)
3. `inventory.reserve()` deducts physical stock and `orders.add()` assigns an ID and records the line items, customer, payment mode, status, coupon, subtotal, discount, GST, and total. The route calls `store.appendAudit()` and `store.write()` to persist the updated data, then returns the order with HTTP 201. [Source](https://github.com/JayanGupta/ShopLedger/blob/main/routes/orders.js#L86-L104)

### Checkout versus printable invoice

- `pricing.computeTotals()` uses the pre-tax subtotal for coupon calculation, applies the coupon cap, and allocates the discount proportionally across lines. `tax.getRateForItem()` resolves each line’s HSN slab, and checkout calculates GST on the discounted line values. [Pricing](https://github.com/JayanGupta/ShopLedger/blob/main/lib/pricing.js#L23-L63) · [Coupons](https://github.com/JayanGupta/ShopLedger/blob/main/lib/coupons.js#L49-L63) · [Tax](https://github.com/JayanGupta/ShopLedger/blob/main/lib/tax.js#L9-L20)
- `invoice.computeInvoiceFigures()` uses a line's `gstRate` or the 18% default. New order lines store HSN but omit `gstRate`. The invoice calculates GST on gross line values and applies percentage coupons to the tax-inclusive subtotal without the cap. `invoice.render()` compares the recalculated total with the stored total. [Invoice](https://github.com/JayanGupta/ShopLedger/blob/main/lib/invoice.js#L14-L76) · [Order line fields](https://github.com/JayanGupta/ShopLedger/blob/main/routes/orders.js#L42-L50)
- Order #1002 illustrates the difference. The saved total is ₹963.90 with ₹45.90 GST. Applying the invoice formula to its ₹1,020.00 subtotal produces ₹183.60 GST and a ₹120.36 SAVE10 discount, for an invoice total of ₹1,083.24. These figures come from reading the seed data and working through the formula. [Seed data](https://github.com/JayanGupta/ShopLedger/blob/main/data/db.json) · [Invoice calculation](https://github.com/JayanGupta/ShopLedger/blob/main/lib/invoice.js#L14-L54)

### Risks and outdated code

- Checkout and printing have separate tax and coupon calculations that already produce different results. The JSON store rewrites the full database synchronously. [Pricing](https://github.com/JayanGupta/ShopLedger/blob/main/lib/pricing.js) · [Invoice](https://github.com/JayanGupta/ShopLedger/blob/main/lib/invoice.js) · [Storage](https://github.com/JayanGupta/ShopLedger/blob/main/lib/store.js#L15-L24)
- The order route converts invalid or nonpositive quantities to one and accepts a caller-supplied order status without checking it. [Order route](https://github.com/JayanGupta/ShopLedger/blob/main/routes/orders.js#L27-L104)
- The manifest declares Express `^4.17.1` and body-parser `^1.19.0`, with no committed lockfile to identify the exact installed versions. The test command is a placeholder. [Manifest](https://github.com/JayanGupta/ShopLedger/blob/main/package.json) · [Repository files](https://github.com/JayanGupta/ShopLedger/tree/main)

## I suspect — inferred from the source

Reprinting an old order after a coupon configuration change could change the invoice figures. The invoice uses the current coupon settings, while an order stores aggregate amounts and omits the per-line GST and discount breakdown. [Invoice calculation](https://github.com/JayanGupta/ShopLedger/blob/main/lib/invoice.js#L14-L54) · [Saved order fields](https://github.com/JayanGupta/ShopLedger/blob/main/lib/orders.js#L4-L17)

## Questions for the team

1. Should a reprinted invoice always match the ledger amounts captured at checkout?
2. For older orders that only store aggregate GST, what tax amount should the invoice show on each line?
3. How should checkout allocate any paise left over when apportioning a coupon across lines with different GST rates?
