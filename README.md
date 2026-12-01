# ShopLedger

ShopLedger is a Node and Express point of sale app for a wholesale and retail shop. It tracks products and stock, orders, customer Khata balances, GST invoices, and reconciliation reports. The browser interface is in `public/`, the API routes are in `routes/`, and the business logic is in `lib/`.

## Run locally

Use Node.js 22 or newer. From the repository root, run `npm install` and then `npm start`. Open `http://localhost:3000`. Placing an order or recording a settlement updates the tracked `data/db.json` file.

Run the workshop tests with `node --test`. The test fixtures are held in memory.

## Workshop checkpoints

| Stage | Work and evidence |
| --- | --- |
| CP1 · Explain | [Read-only code review](CHECKPOINT-1.md) covers the app, module map, order flow, risks, and Ticket 1. The CP1 screenshot was submitted through the workshop form. |
| CP2 · Diagram | [Architecture diagram](docs/architecture.svg) and [screenshot](docs/evidence/cp2.png) show the UI, server, routes, modules, data file, and order flow. |
| Before CP3 · Instructions | [AGENTS.md](AGENTS.md) records the verified stack, module map, commands, scope, and test rules. [Screenshot](docs/evidence/agents.png). |
| CP3 · Test | [Characterization and regression tests](test/invoice.test.js) use Node's test runner and in-memory orders. [Passing characterization output](docs/evidence/cp3.png). |
| CP4 · Fix | The [before and after evidence](docs/evidence/cp4.png) shows a failing regression, passing tests, and invoice #1002 before and after the fix. |
| CP5 · Pull request | [Open Ticket 1 pull request](https://github.com/tanmayrsm/ShopLedger/pull/1) into this fork's `main` branch. [Screenshot](docs/evidence/cp5.png). |

## Ticket 1

The printable invoice used a separate GST and coupon calculation from checkout. This produced seven mismatches in the eight seeded orders. The fix makes invoice figures use the existing checkout pricing calculation in `lib/pricing.js`. All five tests pass, and the GST audit reports zero mismatches in the temporary app used for verification.

The pull request references [the workshop issue](https://github.com/JayanGupta/ShopLedger/issues/1). It remains open for review.
