const assert = require('node:assert/strict');
const test = require('node:test');

const { computeInvoiceFigures, render } = require('../lib/invoice');

function line(name, hsn, price, qty = 1) {
  return { id: name, sku: name, name, hsn, price, qty };
}

const save10Order = {
  id: 1002,
  coupon: 'SAVE10',
  items: [line('Rice', '1006', 640), line('Sunflower oil', '1512', 190, 2)],
  subtotal: 1020,
  discount: 102,
  tax: 45.90,
  total: 963.90
};
const cappedOrder = {
  id: 1004,
  coupon: 'SAVE10',
  items: [line('Groundnut oil', '1508', 1120, 2)],
  subtotal: 2240,
  discount: 150,
  tax: 104.50,
  total: 2194.50
};
const mixedRateOrder = {
  id: 1007,
  coupon: '',
  items: [line('Ghee', '0405', 450, 2), line('Sunflower oil', '1512', 190, 2)],
  subtotal: 1280,
  discount: 0,
  tax: 127,
  total: 1407
};
const defaultRateOrder = {
  id: 1008,
  coupon: '',
  items: [line('Tea', '0902', 140), line('Drink concentrate', '2106', 180, 2)],
  subtotal: 500,
  discount: 0,
  tax: 90,
  total: 590
};

function amounts(invoice) {
  return [invoice.subtotal, invoice.discount, invoice.tax, invoice.total];
}

test('CURRENT BEHAVIOUR: SAVE10 is applied after GST and the invoice warns', () => {
  const invoice = computeInvoiceFigures(save10Order);
  assert.deepEqual(amounts(invoice), [1020, 120.36, 183.60, 1083.24]);
  assert.match(render(save10Order), /Accountant Reconciliation Notice/);
});

test('CURRENT BEHAVIOUR: SAVE10 exceeds its checkout cap', () => {
  assert.deepEqual(amounts(computeInvoiceFigures(cappedOrder)), [2240, 264.32, 403.20, 2378.88]);
});

test('CURRENT BEHAVIOUR: 5% and 12% items are both taxed at 18%', () => {
  const invoice = computeInvoiceFigures(mixedRateOrder);
  assert.deepEqual(invoice.rows.map(row => row.gstPercent), [18, 18]);
  assert.deepEqual(amounts(invoice), [1280, 0, 230.40, 1510.40]);
});

test('An 18% order without a coupon agrees with the ledger', () => {
  const invoice = computeInvoiceFigures(defaultRateOrder);
  assert.deepEqual(amounts(invoice), [500, 0, 90, 590]);
  assert.doesNotMatch(render(defaultRateOrder), /Accountant Reconciliation Notice/);
});
