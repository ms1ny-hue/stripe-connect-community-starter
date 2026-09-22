import assert from 'node:assert/strict';
import test from 'node:test';

process.env.NODE_ENV = 'test';
process.env.STRIPE_SECRET_KEY = 'sk_test_placeholder';

const {
  nonnegativeInteger,
  positiveInteger,
  requiredString,
} = await import('../src/server.js');

test('positiveInteger accepts positive minor-unit amounts', () => {
  assert.equal(positiveInteger(2000, 'amount'), 2000);
  assert.throws(() => positiveInteger(0, 'amount'), /positive integer/);
  assert.throws(() => positiveInteger(2.5, 'amount'), /positive integer/);
});

test('nonnegativeInteger accepts a zero fee', () => {
  assert.equal(nonnegativeInteger(0, 'fee'), 0);
  assert.throws(() => nonnegativeInteger(-1, 'fee'), /nonnegative integer/);
});

test('requiredString trims identifiers', () => {
  assert.equal(requiredString(' acct_123 ', 'account'), 'acct_123');
  assert.throws(() => requiredString('', 'account'), /required/);
});
