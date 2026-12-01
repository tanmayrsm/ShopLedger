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

test('SAVE10 reduces the taxable amount and the invoice agrees with the ledger', () => {
  const invoice = computeInvoiceFigures(save10Order);
  assert.deepEqual(amounts(invoice), [1020, 102, 45.90, 963.90]);
  assert.doesNotMatch(render(save10Order), /Accountant Reconciliation Notice/);
});

test('The invoice applies the SAVE10 checkout cap', () => {
  assert.deepEqual(amounts(computeInvoiceFigures(cappedOrder)), [2240, 150, 104.50, 2194.50]);
});

test('Each item uses its own 5% or 12% GST slab', () => {
  const invoice = computeInvoiceFigures(mixedRateOrder);
  assert.deepEqual(invoice.rows.map(row => row.gstPercent), [12, 5]);
  assert.deepEqual(amounts(invoice), [1280, 0, 127, 1407]);
});

test('An 18% order without a coupon agrees with the ledger', () => {
  const invoice = computeInvoiceFigures(defaultRateOrder);
  assert.deepEqual(amounts(invoice), [500, 0, 90, 590]);
  assert.doesNotMatch(render(defaultRateOrder), /Accountant Reconciliation Notice/);
});

test('A mixed-slab FLAT50 invoice agrees with checkout and splits GST', () => {
  const order = {
    id: 1003,
    coupon: 'FLAT50',
    items: [line('Butter', '0405', 260), line('Tea', '0902', 140)],
    total: 399.35
  };
  const invoice = computeInvoiceFigures(order);
  assert.deepEqual(amounts(invoice), [400, 50, 49.35, 399.35]);
  assert.deepEqual(invoice.rows.map(row => [row.gstPercent, row.lineTax]), [[12, 27.30], [18, 22.05]]);
  assert.deepEqual([invoice.cgst, invoice.sgst], [24.68, 24.67]);
  assert.doesNotMatch(render(order), /Accountant Reconciliation Notice/);
});
