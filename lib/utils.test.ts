import test, { describe } from 'node:test';
import assert from 'node:assert/strict';
import {
  formatCurrency,
  formatDate,
  formatShortDate,
  getDayOfMonth,
  isRecurringPaid,
  isDueSoon,
  sortTransactions,
} from './utils';
import type { Transaction } from './types';

describe('Financial Utility Functions', () => {
  test('formatCurrency formats numbers into USD currency strings', () => {
    assert.equal(formatCurrency(75.5), '$75.50');
    assert.equal(formatCurrency(0), '$0.00');
    assert.equal(formatCurrency(-50), '$50.00');
  });

  test('formatDate formats ISO dates into readable UK string', () => {
    const formatted = formatDate('2024-08-19T00:00:00.000Z');
    assert.ok(formatted.includes('Aug'));
    assert.ok(formatted.includes('2024'));
  });

  test('formatShortDate formats ISO dates into DD/MM/YYYY', () => {
    const formatted = formatShortDate('2024-08-19T00:00:00.000Z');
    assert.equal(formatted, '19/08/2024');
  });

  test('getDayOfMonth extracts numeric day from date string', () => {
    assert.equal(getDayOfMonth('2024-08-19T00:00:00.000Z'), 19);
  });

  test('isRecurringPaid calculates if bill date has passed relative to latest date', () => {
    const latestDate = '2024-08-20T00:00:00.000Z';
    assert.equal(isRecurringPaid('2024-08-15T00:00:00.000Z', latestDate), true);
    assert.equal(isRecurringPaid('2024-08-25T00:00:00.000Z', latestDate), false);
  });

  test('isDueSoon identifies bills due within 5 days', () => {
    const latestDate = '2024-08-15T00:00:00.000Z';
    assert.equal(isDueSoon('2024-08-18T00:00:00.000Z', latestDate), true);
    assert.equal(isDueSoon('2024-08-25T00:00:00.000Z', latestDate), false);
  });

  test('sortTransactions sorts transactions correctly by criteria', () => {
    const mockTx: Transaction[] = [
      { name: 'Beta', category: 'General', date: '2024-08-10T00:00:00Z', amount: 10, avatar: '', recurring: false },
      { name: 'Alpha', category: 'General', date: '2024-08-20T00:00:00Z', amount: 50, avatar: '', recurring: false },
    ];

    const sortedLatest = sortTransactions(mockTx, 'latest');
    assert.equal(sortedLatest[0].name, 'Alpha');

    const sortedAZ = sortTransactions(mockTx, 'a-z');
    assert.equal(sortedAZ[0].name, 'Alpha');

    const sortedHighest = sortTransactions(mockTx, 'highest');
    assert.equal(sortedHighest[0].amount, 50);
  });
});
