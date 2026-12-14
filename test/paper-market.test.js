import assert from 'node:assert/strict';
import test from 'node:test';
import { createPaperMarket, tickMs } from '../assets/paper-market.js';

test('repeated order requests have a single fill and cannot change their payload', () => {
  const market = createPaperMarket();
  const request = market.submit('P1', 'ALP', 'buy', 3);
  assert.equal(request.order.status, 'Pending');
  assert.equal(market.submit('P1', 'ALP', 'buy', 3).order, request.order);
  assert.match(market.submit('P1', 'ALP', 'sell', 3).error, /different paper order/);
  market.step();
  assert.equal(request.order.status, 'Accepted');
  market.step();
  assert.equal(request.order.status, 'Filled');
  assert.equal(request.order.price, market.quotes.get('ALP').ask);
  market.step();
  assert.equal(market.submit('P1', 'ALP', 'buy', 3).order, request.order);
  assert.deepEqual(market.ledger.get('ALP'), { quantity: 3, cash: -3 * request.order.price });
  assert.equal(market.events.filter(event => event.message === 'P1 ALP Filled.').length, 1);
});

test('rejects stale quotes and leaves cancelled orders out of the ledger after reconnect', () => {
  let now = 0;
  const market = createPaperMarket(() => now);
  const request = market.submit('P1', 'ALP', 'buy', 1);
  market.step();
  market.toggleFeed();
  market.step();
  assert.equal(request.order.status, 'Accepted');
  assert.match(market.submit('P2', 'BRV', 'buy', 1).error, /fresh synthetic quote/);
  assert.equal(market.cancel('P1'), true);
  market.toggleFeed();
  market.step();
  assert.equal(market.feed, 'Connected');
  assert.equal(request.order.status, 'Cancelled');
  assert.equal(market.ledger.get('ALP').quantity, 0);
  now = tickMs * 4;
  assert.match(market.submit('P2', 'BRV', 'buy', 1).error, /fresh synthetic quote/);
});

test('limits quantity, request rate, and simulated position size', () => {
  const market = createPaperMarket();
  assert.match(market.submit('P1', 'ALP', 'buy', 11).error, /whole quantity/);
  market.submit('P1', 'ALP', 'buy', 10);
  assert.match(market.submit('P2', 'BRV', 'buy', 1).error, /next synthetic quote/);
  market.step();
  assert.match(market.submit('P2', 'ALP', 'buy', 1).error, /open order/);
  market.step();
  market.submit('P2', 'ALP', 'buy', 10);
  market.step();
  market.step();
  assert.equal(market.ledger.get('ALP').quantity, 20);
  assert.match(market.submit('P3', 'ALP', 'buy', 1).error, /limited to 20/);
});
